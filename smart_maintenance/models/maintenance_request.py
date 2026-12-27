from datetime import timedelta

from odoo import _, api, fields, models


PRIORITY_SELECTION = [
    ('0', 'Low'),
    ('1', 'Normal'),
    ('2', 'High'),
    ('3', 'Urgent'),
]

MAINTENANCE_STAGE_SELECTION = [
    ('new', 'New'),
    ('in_progress', 'In Progress'),
    ('repaired', 'Repaired'),
]


class AssetMaintenanceRequest(models.Model):
    _name = 'asset.maintenance.request'
    _description = 'Equipment Maintenance Request'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    _order = 'priority desc, scheduled_date asc, id desc'

    name = fields.Char(
        string='Request Title',
        required=True,
        tracking=True,
    )
    equipment_id = fields.Many2one(
        comodel_name='asset.equipment',
        string='Equipment',
        required=True,
        ondelete='cascade',
        tracking=True,
    )
    issue_description = fields.Text(
        string='Issue Description',
        required=True,
    )
    priority = fields.Selection(
        selection=PRIORITY_SELECTION,
        string='Priority',
        required=True,
        default='1',
        tracking=True,
    )
    scheduled_date = fields.Date(
        string='Scheduled Date',
        required=True,
        default=fields.Date.context_today,
        tracking=True,
    )
    stage = fields.Selection(
        selection=MAINTENANCE_STAGE_SELECTION,
        string='Stage',
        required=True,
        default='new',
        tracking=True,
        group_expand='_expand_stage_values',
    )
    user_id = fields.Many2one(
        comodel_name='res.users',
        string='Assigned Technician',
        default=lambda self: self.env.user,
        tracking=True,
    )

    @api.model
    def _expand_stage_values(self, stages, domain, order):
        return [key for key, _label in MAINTENANCE_STAGE_SELECTION]

    def _sync_equipment_status(self):
        """Set linked equipment status to Under Maintenance for In Progress requests."""
        equipment_to_update = self.filtered(
            lambda req: req.stage == 'in_progress' and req.equipment_id
        ).mapped('equipment_id').filtered(
            lambda eq: eq.status != 'under_maintenance'
        )
        if equipment_to_update:
            equipment_to_update.write({'status': 'under_maintenance'})

    @api.model_create_multi
    def create(self, vals_list):
        records = super().create(vals_list)
        records._sync_equipment_status()
        return records

    def write(self, vals):
        result = super().write(vals)
        if 'stage' in vals or 'equipment_id' in vals:
            self._sync_equipment_status()
        return result

    def action_set_new(self):
        self.write({'stage': 'new'})

    def action_start_progress(self):
        self.write({'stage': 'in_progress'})

    def action_mark_repaired(self):
        self.write({'stage': 'repaired'})

    @api.model
    def _cron_send_service_alerts(self):
        """Schedule reminder activities for upcoming (next 7 days) or overdue maintenance."""
        today = fields.Date.today()
        upcoming_cutoff = today + timedelta(days=7)
        pending_requests = self.search([
            ('stage', '!=', 'repaired'),
            ('scheduled_date', '<=', upcoming_cutoff),
        ])
        activity_type = self.env.ref('mail.mail_activity_data_todo', raise_if_not_found=False)
        if not activity_type:
            return
        model_id = self.env['ir.model']._get_id(self._name)
        for request in pending_requests:
            is_overdue = request.scheduled_date < today
            summary = (
                _('Overdue maintenance alert: %s', request.scheduled_date)
                if is_overdue
                else _('Upcoming maintenance reminder: %s', request.scheduled_date)
            )
            existing = self.env['mail.activity'].search_count([
                ('res_model_id', '=', model_id),
                ('res_id', '=', request.id),
                ('activity_type_id', '=', activity_type.id),
                ('summary', '=', summary),
            ])
            if existing:
                continue
            target_user = request.user_id or request.equipment_id.assigned_user_id or self.env.user
            request.activity_schedule(
                activity_type_id=activity_type.id,
                summary=summary,
                note=_(
                    'Maintenance request "%s" for equipment %s is scheduled for %s.',
                    request.name,
                    request.equipment_id.name,
                    request.scheduled_date,
                ),
                date_deadline=request.scheduled_date,
                user_id=target_user.id,
            )
