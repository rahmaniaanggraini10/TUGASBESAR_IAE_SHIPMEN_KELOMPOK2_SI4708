import { query } from './database';

export const resolvers = {
  Query: {
    vehicles: async () => {
      const result = await query('SELECT * FROM vehicles ORDER BY created_at DESC');
      return result.rows;
    },
    vehicle: async (_: any, { id }: { id: string }) => {
      const result = await query('SELECT * FROM vehicles WHERE vehicle_id = $1', [id]);
      return result.rows[0] || null;
    },
    vehiclesByStatus: async (_: any, { status }: { status: string }) => {
      const result = await query('SELECT * FROM vehicles WHERE status = $1 ORDER BY created_at DESC', [status]);
      return result.rows;
    },
  },
  Mutation: {
    createVehicle: async (_: any, args: any) => {
      const { V_type, license_plate, capacity, status } = args;
      const result = await query(
        'INSERT INTO vehicles (V_type, license_plate, capacity, status) VALUES ($1, $2, $3, $4) RETURNING *',
        [V_type, license_plate, capacity, status]
      );
      return result.rows[0];
    },
    updateVehicle: async (_: any, args: any) => {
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
        const result = await query('SELECT * FROM vehicles WHERE vehicle_id = $1', [id]);
        return result.rows[0];
      }

      values.push(id);
      const result = await query(
        `UPDATE vehicles SET ${fields.join(', ')} WHERE vehicle_id = $${paramCount} RETURNING *`,
        values
      );
      return result.rows[0];
    },
    deleteVehicle: async (_: any, { id }: { id: string }) => {
      const result = await query('DELETE FROM vehicles WHERE vehicle_id = $1', [id]);
      return result.rowCount! > 0;
    },
  },
  Vehicle: {
    __resolveReference: async (reference: { vehicle_id: string }) => {
      const result = await query('SELECT * FROM vehicles WHERE vehicle_id = $1', [
        reference.vehicle_id,
      ]);
      return result.rows[0];
    },
  },
};

