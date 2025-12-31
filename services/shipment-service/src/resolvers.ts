import { query } from './database';

export const resolvers = {
  Query: {
    shipments: async () => {
      const result = await query('SELECT * FROM shipments ORDER BY created_at DESC');
      return result.rows.map(row => ({
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      }));
    },
    shipment: async (_: any, { id }: { id: string }) => {
      const result = await query('SELECT * FROM shipments WHERE shipment_id = $1', [id]);
      if (!result.rows[0]) return null;
      const row = result.rows[0];
      return {
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      };
    },
    shipmentsByCustomer: async (_: any, { customer_id }: { customer_id: string }) => {
      const result = await query(
        'SELECT * FROM shipments WHERE customer_id = $1 ORDER BY created_at DESC',
        [customer_id]
      );
      return result.rows.map(row => ({
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      }));
    },
    shipmentsByStatus: async (_: any, { status }: { status: string }) => {
      const result = await query(
        'SELECT * FROM shipments WHERE status = $1 ORDER BY created_at DESC',
        [status]
      );
      return result.rows.map(row => ({
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      }));
    },
    shipmentsByVehicle: async (_: any, { vehicle_id }: { vehicle_id: string }) => {
      const result = await query(
        'SELECT * FROM shipments WHERE vehicle_id = $1 ORDER BY created_at DESC',
        [vehicle_id]
      );
      return result.rows.map(row => ({
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      }));
    },
  },
  Mutation: {
    createShipment: async (_: any, args: any) => {
      const {
        customer_id,
        origin_address,
        destination_address,
        S_type,
        weight,
        status,
        vehicle_id,
      } = args;
      const result = await query(
        'INSERT INTO shipments (customer_id, origin_address, destination_address, S_type, weight, status, vehicle_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [customer_id, origin_address, destination_address, S_type || 'Domestic', weight || 0, status || 'pending', vehicle_id || null]
      );
      const row = result.rows[0];
      return {
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      };
    },
    updateShipment: async (_: any, args: any) => {
      const { id, ...updates } = args;
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      Object.keys(updates).forEach((key) => {
        if (updates[key] !== undefined) {
          fields.push(`${key} = $${paramCount}`);
          values.push(updates[key]);
          paramCount++;
        }
      });

      if (fields.length === 0) {
        const result = await query('SELECT * FROM shipments WHERE shipment_id = $1', [id]);
        return result.rows[0];
      }

      values.push(id);
      const result = await query(
        `UPDATE shipments SET ${fields.join(', ')} WHERE shipment_id = $${paramCount} RETURNING *`,
        values
      );
      if (!result.rows[0]) return null;
      const row = result.rows[0];
      return {
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      };
    },
    deleteShipment: async (_: any, { id }: { id: string }) => {
      const result = await query('DELETE FROM shipments WHERE shipment_id = $1', [id]);
      return result.rowCount! > 0;
    },
  },
  Shipment: {
    __resolveReference: async (reference: { shipment_id: string }) => {
      const result = await query('SELECT * FROM shipments WHERE shipment_id = $1', [
        reference.shipment_id,
      ]);
      if (!result.rows[0]) return null;
      const row = result.rows[0];
      return {
        ...row,
        S_type: row.S_type || 'Domestic',
        status: row.status || 'pending',
        weight: row.weight || 0,
        origin_address: row.origin_address || '',
        destination_address: row.destination_address || '',
      };
    },
    customer: async (parent: any) => {
      if (!parent.customer_id) return null;
      return { customer_id: parent.customer_id };
    },
    vehicle: async (parent: any) => {
      if (!parent.vehicle_id) return null;
      return { vehicle_id: parent.vehicle_id };
    },
  },
};

