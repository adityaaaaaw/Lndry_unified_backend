import { query } from '../../config/database.js'

/**
 * Repository for vendor_support_tickets.
 */
export class SupportTicketsRepository {
  /**
   * Create a new ticket.
   * @param {{ vendorId, userId, title, description, category }} data
   */
  async create(data) {
    const { rows } = await query(
      `INSERT INTO vendor_support_tickets
         (id, vendor_id, user_id, ticket_ref, title, description, category)
       VALUES
         (gen_random_uuid(),
          $1, $2,
          'TKT-' || nextval('vendor_ticket_ref_seq'),
          $3, $4, $5)
       RETURNING id, ticket_ref, title, description, category, status, priority,
                 created_at, updated_at`,
      [data.vendorId, data.userId, data.title, data.description, data.category]
    )
    return rows[0]
  }

  /**
   * List tickets for a vendor, newest first.
   * @param {string} vendorId
   * @param {{ limit?: number, offset?: number }} opts
   */
  async listByVendor(vendorId, { limit = 20, offset = 0 } = {}) {
    const { rows } = await query(
      `SELECT id, ticket_ref, title, description, category, status, priority,
              created_at, updated_at
       FROM vendor_support_tickets
       WHERE vendor_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [vendorId, limit, offset]
    )
    return rows
  }

  /**
   * Count tickets for a vendor.
   */
  async countByVendor(vendorId) {
    const { rows } = await query(
      `SELECT COUNT(*)::int AS total FROM vendor_support_tickets WHERE vendor_id = $1`,
      [vendorId]
    )
    return rows[0].total
  }
}
