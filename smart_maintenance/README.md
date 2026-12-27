# Smart Equipment & Maintenance Tracker (`smart_maintenance`)

Custom Odoo 17 module to track manufacturing equipment, warranty expiry dates, preventive maintenance requests, and automated service alerts.

## Features

- **Data Models**
  - `asset.equipment`: Tracks Equipment Name, unique Serial Number, Purchase Date, Warranty Expiry Date, Assigned Employee (`res.users`), Status (`Draft`, `Active`, `Under Maintenance`, `Scrapped`), and live computed `is_under_warranty`.
  - `asset.maintenance.request`: Links to `asset.equipment` (`Many2one`), Request Title, Issue Description, Priority (`Low`, `Normal`, `High`, `Urgent`), Scheduled Date, Assigned Technician, and Stage (`New`, `In Progress`, `Repaired`).
- **Business Logic & Automation**
  - Live computed & searchable `is_under_warranty` boolean field comparing today's date with `warranty_expiry_date`.
  - `@api.constrains` validation preventing `warranty_expiry_date` earlier than `purchase_date`.
  - Automatic status sync: creating or updating a maintenance request to `In Progress` sets the linked equipment's status to `Under Maintenance`.
  - Daily scheduled actions (`ir.cron`) that create reminder activities for warranties expiring within 30 days and upcoming/overdue maintenance requests.
- **User Interface (XML)**
  - Form, List (`<tree>`), Search, and grouped Kanban views (`status` for Equipment, `stage` for Maintenance Requests).
  - Smart Button on the Equipment form view showing the count of linked maintenance requests and opening the filtered list.
- **Security**
  - Access rules in `security/ir.model.access.csv` for internal users (`base.group_user`, read/write/create) and administrators (`base.group_system`, full CRUD).

## Installation

1. Copy the `smart_maintenance` folder into your Odoo addons path.
2. Restart the Odoo server and enable Developer Mode.
3. Navigate to **Apps → Update Apps List**.
4. Search for **Smart Equipment & Maintenance Tracker** and click **Install**.

## Compatibility Note

This module targets **Odoo 17** (`<tree>`, inline `invisible="..."` expressions, `<t t-name="kanban-box">`, and `numbercall` on `ir.cron`). If deploying on **Odoo 18+**, replace `<tree>` with `<list>`, `<t t-name="kanban-box">` with `<t t-name="card">`, `<div class="oe_chatter">` with `<chatter/>`, and remove `numbercall` from `data/maintenance_cron.xml`.
