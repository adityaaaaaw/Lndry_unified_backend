import { success, error } from '../../utils/apiResponse.js'
import { SupportTicketsRepository } from './support-tickets.repository.js'
import { SupportTicketsService } from './support-tickets.service.js'
import { VendorsRepository } from './vendors.repository.js'

/**
 * Vendor Support Tickets Routes
 * Prefix: /api/v1/vendor/support-tickets
 *
 * GET  /          — list tickets for the authenticated vendor
 * POST /          — create a new ticket
 */
export default async function supportTicketsRoutes(fastify) {
  const svc = new SupportTicketsService(
    new SupportTicketsRepository(),
    new VendorsRepository()
  )

  // All routes require a valid JWT
  fastify.addHook('preHandler', fastify.authenticate)

  /**
   * POST / — create a ticket
   */
  fastify.post('/', {
    schema: {
      tags: ['Vendor Support'],
      summary: 'Create a support ticket',
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const ticket = await svc.create(request.user.id, request.body)
      return reply.code(201).send(success(ticket, 'Support ticket created successfully'))
    } catch (err) {
      const code = err.statusCode ?? 500
      return reply.code(code).send(error(err.message ?? 'Failed to create ticket', 'CREATE_TICKET_FAILED'))
    }
  })

  /**
   * GET / — list tickets for the authenticated vendor
   */
  fastify.get('/', {
    schema: {
      tags: ['Vendor Support'],
      summary: 'List support tickets',
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const { page = 1, limit = 20 } = request.query
      const result = await svc.list(request.user.id, { page: Number(page), limit: Number(limit) })
      return reply.code(200).send(success(result.tickets, 'Tickets fetched', {
        page: result.page,
        limit: result.limit,
        total: result.total,
      }))
    } catch (err) {
      const code = err.statusCode ?? 500
      return reply.code(code).send(error(err.message ?? 'Failed to fetch tickets', 'FETCH_TICKETS_FAILED'))
    }
  })
}
