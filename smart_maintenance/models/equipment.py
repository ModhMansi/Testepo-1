from datetime import timedelta

from odoo import _, api, fields, models
from odoo.exceptions import ValidationError


EQUIPMENT_STATUS_SELECTION = [
    ('draft', 'Draft'),
    ('active', 'Active'),
    ('under_maintenance', 'Under Maintenance'),
    ('scrapped', 'Scrapped'),
]


class AssetEquipment(models.Model):
    _name = 'asset.equipment'
    _description = 'Equipment Asset'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    _order = 'name, id'

    name = fields.Char(
        string='Equipment Name',
        required=True,
        tracking=True,
    )
    serial_number = fields.Char(
        string='Serial Number',
        required=True,
        copy=False,
        tracking=True,
    )
    purchase_date = fields.Date(
        string='Purchase Date',
        required=True,
        default=fields.Date.context_today,
        tracking=True,
    )
    warranty_expiry_date = fields.Date(
        string='Warranty Expiry Date',
        tracking=True,
    )
    is_under_warranty = fields.Boolean(
        string='Under Warranty',
        compute='_compute_is_under_warranty',
        search='_search_is_under_warranty',
    )
    assigned_user_id = fields.Many2one(
        comodel_name='res.users',
        string='Assigned Employee',
        tracking=True,
    )
    status = fields.Selection(
        selection=EQUIPMENT_STATUS_SELECTION,
        string='Status',
        required=True,
        default='draft',
        tracking=True,
        group_expand='_expand_status_values',
    )
    maintenance_request_ids = fields.One2many(
        comodel_name='asset.maintenance.request',
        inverse_name='equipment_id',
        string='Maintenance Requests',
    )
    maintenance_request_count = fields.Integer(
        string='Maintenance Count',
        compute='_compute_maintenance_request_count',
    )

    _sql_constraints = [
        (
            'serial_number_unique',
            'unique(serial_number)',
            'Serial Number must be unique per equipment asset.',
        ),
    ]

    @api.model
    def _expand_status_values(self, states, domain, order):
        return [key for key, _label in EQUIPMENT_STATUS_SELECTION]

    @api.depends('warranty_expiry_date')
    def _compute_is_under_warranty(self):
        today = fields.Date.today()
        for record in self:
            record.is_under_warranty = bool(
                record.warranty_expiry_date and record.warranty_expiry_date >= today
            )

    @api.model
    def _search_is_under_warranty(self, operator, value):
        if operator not in ('=', '!=') or not isinstance(value, bool):
            raise ValidationError(_('Unsupported search operator for Under Warranty.'))
        today = fields.Date.today()
        is_positive = (operator == '=' and value) or (operator == '!=' and not value)
        if is_positive:
            return [('warranty_expiry_date', '>=', today)]
        return [
            '|',
            ('warranty_expiry_date', '=', False),
            ('warranty_expiry_date', '<', today),
        ]

    @api.constrains('purchase_date', 'warranty_expiry_date')
    def _check_warranty_expiry_date(self):
        for record in self:
            if (
                record.purchase_date
                and record.warranty_expiry_date
                and record.warranty_expiry_date < record.purchase_date
            ):
                raise ValidationError(
                    _(
                        'Warranty Expiry Date (%(warranty)s) cannot be earlier than '
                        'Purchase Date (%(purchase)s) for %(equipment)s.',
                        warranty=record.warranty_expiry_date,
                        purchase=record.purchase_date,
                        equipment=record.name or _('this equipment'),
                    )
                )

    def _compute_maintenance_request_count(self):
        counts = {}
        if self.ids:
            grouped_data = self.env['asset.maintenance.request']._read_group(
                domain=[('equipment_id', 'in', self.ids)],
                groupby=['equipment_id'],
                aggregates=['__count'],
            )
            counts = {equipment.id: count for equipment, count in grouped_data}
        for record in self:
            record.maintenance_request_count = counts.get(record.id, 0)

    def action_view_maintenance_requests(self):
        self.ensure_one()
        return {
            'name': _('Maintenance Requests'),
            'type': 'ir.actions.act_window',
            'res_model': 'asset.maintenance.request',
            'view_mode': 'tree,kanban,form',
            'domain': [('equipment_id', '=', self.id)],
            'context': {'default_equipment_id': self.id},
        }

    def action_set_draft(self):
        self.write({'status': 'draft'})

    def action_set_active(self):
        self.write({'status': 'active'})

    def action_set_under_maintenance(self):
        self.write({'status': 'under_maintenance'})

    def action_set_scrapped(self):
        self.write({'status': 'scrapped'})

    @api.model
    def _cron_check_expiring_warranties(self):
        """Schedule reminder activities for warranties expiring within 30 days."""
        today = fields.Date.today()
        alert_cutoff = today + timedelta(days=30)
        expiring_equipment = self.search([
            ('status', '!=', 'scrapped'),
            ('warranty_expiry_date', '>=', today),
            ('warranty_expiry_date', '<=', alert_cutoff),
        ])
        activity_type = self.env.ref('mail.mail_activity_data_todo', raise_if_not_found=False)
        if not activity_type:
            return
        model_id = self.env['ir.model']._get_id(self._name)
        for equipment in expiring_equipment:
            summary = _('Warranty expiring soon: %s', equipment.warranty_expiry_date)
            existing = self.env['mail.activity'].search_count([
                ('res_model_id', '=', model_id),
                ('res_id', '=', equipment.id),
                ('activity_type_id', '=', activity_type.id),
                ('summary', '=', summary),
            ])
            if existing:
                continue
            target_user = equipment.assigned_user_id or self.env.user
            equipment.activity_schedule(
                activity_type_id=activity_type.id,
                summary=summary,
                note=_(
                    'Warranty for equipment %s (Serial: %s) expires on %s.',
                    equipment.name,
                    equipment.serial_number,
                    equipment.warranty_expiry_date,
                ),
                date_deadline=equipment.warranty_expiry_date,
                user_id=target_user.id,
            )
