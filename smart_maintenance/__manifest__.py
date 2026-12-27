{
    'name': 'Smart Equipment & Maintenance Tracker',
    'version': '17.0.1.0.0',
    'category': 'Manufacturing/Maintenance',
    'summary': 'Track equipment warranties, preventive maintenance schedules, and automated service alerts.',
    'description': """
Smart Equipment & Maintenance Tracker
=====================================
Custom Odoo module for manufacturing teams to:
- Track equipment records, serial numbers, purchase dates, warranty expiry dates, and assigned users.
- Automatically compute live warranty status and enforce valid warranty date ranges.
- Manage maintenance requests with priorities, scheduled dates, and stage workflows.
- Automatically sync equipment status to Under Maintenance when a request moves to In Progress.
- View Form, List (Tree), and grouped Kanban views with a Maintenance Smart Button on Equipment.
- Automate daily service alert activities for expiring warranties and upcoming/overdue maintenance.
    """,
    'author': 'ModhMansi',
    'license': 'LGPL-3',
    'depends': ['base', 'mail'],
    'data': [
        'security/ir.model.access.csv',
        'data/maintenance_cron.xml',
        'views/equipment_views.xml',
        'views/maintenance_request_views.xml',
        'views/menu_views.xml',
    ],
    'installable': True,
    'application': True,
    'auto_install': False,
}
