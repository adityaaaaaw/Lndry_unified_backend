import { VendorsRepository } from './vendors.repository.js'

const VALID_CATEGORIES = ['Order Issue', 'Payout', 'Technical', 'Account', 'Other']

/**
 * Business logic for vendor support tickets.
 */
export class SupportTicketsService {
  /**
   * @param {import('./support-tickets.repository.js').SupportTicketsRepository} repo
   * @param {VendorsRepository} vendorsRepo
   */
  constructor(repo, vendorsRepo) {
    this.repo = repo
    this.vendorsRepo = vendorsRepo
  }

  /**
   * Create a ticket on behalf of the authenticated vendor user.
   * @param {string} userId  - JWT user id
   * @param {{ title, description, category }} data
   */
  async create(userId, data) {
    const vendor = await this.vendorsRepo.findByUserId(userId)
    if (!vendor) throw { statusCode: 404, message: 'Vendor profile not found' }

    const category = VALID_CATEGORIES.includes(data.category) ? data.category : 'Other'

    if (!data.title || data.title.trim().length < 3) {
      throw { statusCode: 400, message: 'Title must be at least 3 characters' }
    }
    if (!data.description || data.description.trim().length < 10) {
      throw { statusCode: 400, message: 'Description must be at least 10 characters' }
    }

    return this.repo.create({
      vendorId: vendor.id,
      userId,
      title: data.title.trim(),
      description: data.description.trim(),
      category,
    })
  }

  /**
   * List tickets for the authenticated vendor user.
   * @param {string} userId
   * @param {{ page?: number, limit?: number }} opts
   */
  async list(userId, { page = 1, limit = 20 } = {}) {
    const vendor = await this.vendorsRepo.findByUserId(userId)
    if (!vendor) throw { statusCode: 404, message: 'Vendor profile not found' }

    const offset = (page - 1) * limit
    const [tickets, total] = await Promise.all([
      this.repo.listByVendor(vendor.id, { limit, offset }),
      this.repo.countByVendor(vendor.id),
    ])

    return { tickets, total, page, limit }
  }
}
