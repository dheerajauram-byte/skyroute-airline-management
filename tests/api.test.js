const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../backend/server');
const { pool } = require('../backend/config/db');

let server;
let baseUrl;
let adminToken;
let passengerToken;
let newlyCreatedFlightId;
let newlyCreatedBookingId;
let bookedInventoryId;

async function apiReq(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('SkyRoute Airline Management System — End-to-End Integration & DBMS Tests', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}/api`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await pool.end();
  });

  it('1. Health endpoint confirms live MySQL 8.x database connection', async () => {
    const res = await apiReq('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
    assert.equal(res.data.database, 'connected');
  });

  it('2. Passenger registration creates user + passenger rows and rejects duplicate email', async () => {
    const uniqueEmail = `test.pax.${Date.now()}@skyroute.demo`;
    const res = await apiReq('POST', '/auth/register', {
      email: uniqueEmail,
      password: 'TestPass@123',
      first_name: 'Kiran',
      last_name: 'Rao',
      phone: '+91-9848099887',
      city: 'Hyderabad'
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.success, true);
    assert.ok(res.data.data.token);
    assert.equal(res.data.data.user.role, 'passenger');

    const dup = await apiReq('POST', '/auth/register', {
      email: uniqueEmail,
      password: 'TestPass@123',
      first_name: 'Kiran',
      last_name: 'Rao',
      phone: '+91-9848099887'
    });
    assert.equal(dup.status, 409);
  });

  it('3. Passenger login & invalid credential handling', async () => {
    const bad = await apiReq('POST', '/auth/login', {
      email: 'aarav.sharma@skyroute.demo',
      password: 'WrongPassword'
    });
    assert.equal(bad.status, 401);

    const ok = await apiReq('POST', '/auth/login', {
      email: 'aarav.sharma@skyroute.demo',
      password: 'Passenger@123'
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.data.data.user.role, 'passenger');
    passengerToken = ok.data.data.token;
  });

  it('4. Admin login & strict role-based authorization enforcement', async () => {
    const unauth = await apiReq('GET', '/admin/dashboard');
    assert.equal(unauth.status, 401);

    const forbidden = await apiReq('GET', '/admin/dashboard', null, passengerToken);
    assert.equal(forbidden.status, 403);

    const adminLogin = await apiReq('POST', '/auth/login', {
      email: 'admin@skyroute.demo',
      password: 'Admin@123'
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.data.user.role, 'admin');
    adminToken = adminLogin.data.data.token;

    const adminOk = await apiReq('GET', '/admin/dashboard', null, adminToken);
    assert.equal(adminOk.status, 200);
    assert.ok(adminOk.data.data.kpis.total_flights >= 20);
  });

  it('5. Admin route validation rejects identical source and destination airports', async () => {
    const res = await apiReq(
      'POST',
      '/admin/routes',
      {
        source_airport_id: 1,
        destination_airport_id: 1,
        distance_km: 500,
        estimated_duration_mins: 60
      },
      adminToken
    );
    assert.equal(res.status, 400);
  });

  it('6. Admin flight creation, invalid date rejection, conflict prevention, and editing', async () => {
    const dep = new Date(Date.now() + 15 * 86400000);
    const badArr = new Date(dep.getTime() - 3600000);

    const invalidDates = await apiReq(
      'POST',
      '/admin/flights',
      {
        flight_number: 'SR901',
        airline_id: 1,
        aircraft_id: 1,
        route_id: 1,
        departure_time: dep.toISOString(),
        arrival_time: badArr.toISOString(),
        base_fare: 5200
      },
      adminToken
    );
    assert.equal(invalidDates.status, 400);

    const arr = new Date(dep.getTime() + 135 * 60000);
    const created = await apiReq(
      'POST',
      '/admin/flights',
      {
        flight_number: 'SR901',
        airline_id: 1,
        aircraft_id: 1,
        route_id: 1,
        departure_time: dep.toISOString(),
        arrival_time: arr.toISOString(),
        base_fare: 5200,
        gate_number: 'A19',
        terminal: 'T1'
      },
      adminToken
    );
    assert.equal(created.status, 201);
    newlyCreatedFlightId = created.data.data.flight_id;

    // Schedule conflict check for same aircraft/time
    const conflict = await apiReq(
      'POST',
      '/admin/flights',
      {
        flight_number: 'SR902',
        airline_id: 1,
        aircraft_id: 1,
        route_id: 1,
        departure_time: dep.toISOString(),
        arrival_time: arr.toISOString(),
        base_fare: 5200
      },
      adminToken
    );
    assert.equal(conflict.status, 409);

    // Edit flight fare & status
    const updated = await apiReq(
      'PUT',
      `/admin/flights/${newlyCreatedFlightId}`,
      { base_fare: 5350, status: 'Scheduled' },
      adminToken
    );
    assert.equal(updated.status, 200);
  });

  it('7. Public flight search & seat map retrieval from MySQL', async () => {
    const searchRes = await apiReq('GET', '/flights/search?from=HYD&to=DEL&cabin_class=economy&passengers=1');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.data.outbound.length >= 1);

    const seatMapRes = await apiReq('GET', `/flights/${newlyCreatedFlightId}/seats`);
    assert.equal(seatMapRes.status, 200);
    const availEco = seatMapRes.data.data.seats.filter((s) => s.status === 'available' && s.cabin_class === 'economy');
    assert.ok(availEco.length >= 10);
    bookedInventoryId = availEco[0].inventory_id;
  });

  it('8. Concurrent & duplicate seat reservation prevention via transaction locking', async () => {
    const payload = {
      flight_id: newlyCreatedFlightId,
      cabin_class: 'economy',
      trip_type: 'one_way',
      inventory_ids: [bookedInventoryId],
      passengers: [
        { full_name: 'Aarav Sharma', age: 30, gender: 'Male', id_type: 'Passport', id_number: 'Z4821001' }
      ],
      promo_code: 'SKYFIRST15'
    };

    // Fire two concurrent booking requests for the exact same seat
    const [r1, r2] = await Promise.all([
      apiReq('POST', '/bookings', payload, passengerToken),
      apiReq('POST', '/bookings', payload, passengerToken)
    ]);

    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409]);

    const winner = r1.status === 201 ? r1.data.data : r2.data.data;
    newlyCreatedBookingId = winner.outbound.booking_id;
    assert.ok(winner.outbound.pnr.startsWith('SR'));
    assert.ok(winner.outbound.discount_amount > 0);
  });

  it('9. Simulated payment failure preserves Pending state; retry success confirms booking & e-ticket', async () => {
    const failPay = await apiReq(
      'POST',
      '/payments/process',
      {
        booking_id: newlyCreatedBookingId,
        payment_method: 'Credit Card',
        account_reference: 'DEMO-1111',
        simulate_outcome: 'fail'
      },
      passengerToken
    );
    assert.equal(failPay.status, 402);

    const okPay = await apiReq(
      'POST',
      '/payments/process',
      {
        booking_id: newlyCreatedBookingId,
        payment_method: 'UPI',
        account_reference: 'aarav@okaxis',
        simulate_outcome: 'success'
      },
      passengerToken
    );
    assert.equal(okPay.status, 200);

    const ticket = await apiReq('GET', `/bookings/${newlyCreatedBookingId}`, null, passengerToken);
    assert.equal(ticket.status, 200);
    assert.equal(ticket.data.data.booking.booking_status, 'Confirmed');
    assert.equal(ticket.data.data.booking.payment_status, 'Successful');
    assert.ok(ticket.data.data.qr_reference.includes(ticket.data.data.booking.pnr));
  });

  it('10. Booking cancellation updates history, inserts refund, and releases seat for re-booking', async () => {
    const cancelRes = await apiReq(
      'POST',
      `/bookings/${newlyCreatedBookingId}/cancel`,
      { reason: 'Testing transactional cancellation & seat release' },
      passengerToken
    );
    assert.equal(cancelRes.status, 200);
    assert.ok(cancelRes.data.data.refund_amount > 0);

    const detailsAfter = await apiReq('GET', `/bookings/${newlyCreatedBookingId}`, null, passengerToken);
    assert.equal(detailsAfter.data.data.booking.booking_status, 'Cancelled');
    assert.equal(detailsAfter.data.data.booking.payment_status, 'Refunded');
    assert.ok(detailsAfter.data.data.cancellation.refund_transaction_ref);

    // Seat should now be available and re-bookable!
    const rebook = await apiReq(
      'POST',
      '/bookings',
      {
        flight_id: newlyCreatedFlightId,
        cabin_class: 'economy',
        trip_type: 'one_way',
        inventory_ids: [bookedInventoryId],
        passengers: [
          { full_name: 'Diya Reddy', age: 28, gender: 'Female', id_type: 'Passport', id_number: 'Z4821002' }
        ]
      },
      passengerToken
    );
    assert.equal(rebook.status, 201);
  });

  it('11. Admin reports, analytics, activity logs, views & stored procedures work cleanly', async () => {
    const reports = await apiReq('GET', '/admin/reports', null, adminToken);
    assert.equal(reports.status, 200);
    assert.ok(reports.data.data.flight_revenue.length >= 20);

    const logs = await apiReq('GET', '/admin/logs', null, adminToken);
    assert.equal(logs.status, 200);
    assert.ok(logs.data.data.length >= 1);

    const [procRes] = await pool.query('CALL sp_calculate_flight_revenue(?)', [newlyCreatedFlightId]);
    assert.equal(procRes[0].length, 1);

    const [histRes] = await pool.query('CALL sp_get_passenger_booking_history(?)', [1]);
    assert.ok(histRes[0].length >= 1);
  });
});
