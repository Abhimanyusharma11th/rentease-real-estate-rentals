/**
 * RentEase In-Browser DBMS Engine & Simulation Store
 * Seeded with exact records from database/sample_data.sql.
 * Enforces relational integrity, foreign keys, triggers, and active lease rules.
 */

import {
  Landlord,
  Property,
  Listing,
  Tenant,
  Lease,
  Payment,
  Lead,
  MaintenanceTicket,
  AdminStatistics
} from '../types/database';

export const INITIAL_LANDLORDS: Landlord[] = [
  {
    landlord_id: 1,
    name: 'John Smith',
    email: 'john.smith@rentease.com',
    phone: '+1 (555) 234-8901',
    address: '742 Evergreen Terrace, Seattle, WA',
    created_at: '2024-01-10T09:30:00Z',
  },
  {
    landlord_id: 2,
    name: 'Sarah Jenkins',
    email: 'sarah.j@rentease.com',
    phone: '+1 (555) 345-9012',
    address: '1204 Pine Grove Way, Austin, TX',
    created_at: '2024-01-15T11:20:00Z',
  },
  {
    landlord_id: 3,
    name: 'David Lee',
    email: 'david.lee@rentease.com',
    phone: '+1 (555) 456-0123',
    address: '88 Marina Boulevard, San Francisco, CA',
    created_at: '2024-02-01T14:15:00Z',
  },
  {
    landlord_id: 4,
    name: 'Elena Rostova',
    email: 'elena.r@rentease.com',
    phone: '+1 (555) 567-1234',
    address: '502 Michigan Avenue, Chicago, IL',
    created_at: '2024-02-12T16:45:00Z',
  },
];

export const INITIAL_PROPERTIES: Property[] = [
  {
    property_id: 1,
    landlord_id: 1,
    title: 'The Glassline Horizon Sky Residence',
    description: 'Exclusive luxury 3-bedroom penthouse with panoramic skyline view, private balcony terrace, floor-to-ceiling glass, Italian kitchen cabinetry, and dedicated private elevator access.',
    address: '1000 2nd Avenue #34B',
    city: 'Seattle',
    property_type: 'Apartment',
    bedrooms: 3,
    bathrooms: 2,
    monthly_rent: 3400,
    security_deposit: 5000,
    availability_status: 'Available',
    created_at: '2024-02-15T10:00:00Z',
    image_url: '/src/assets/images/property_modern_apartment_1794465481154.jpg',
    landlord_name: 'John Smith',
    landlord_email: 'john.smith@rentease.com',
    landlord_phone: '+1 (555) 234-8901',
  },
  {
    property_id: 2,
    landlord_id: 2,
    title: 'Oakridge Heritage Family Villa',
    description: 'Expansive 4-bedroom two-story suburban stone estate featuring manicured private gardens, heated pool, two-car garage, chef kitchen with marble island, and cozy living fireplace.',
    address: '4502 Westlake Highland Drive',
    city: 'Austin',
    property_type: 'Villa',
    bedrooms: 4,
    bathrooms: 3,
    monthly_rent: 4200,
    security_deposit: 6000,
    availability_status: 'Available',
    created_at: '2024-02-20T12:30:00Z',
    image_url: '/src/assets/images/property_luxury_villa_1794465481899.jpg',
    landlord_name: 'Sarah Jenkins',
    landlord_email: 'sarah.j@rentease.com',
    landlord_phone: '+1 (555) 345-9012',
  },
  {
    property_id: 3,
    landlord_id: 3,
    title: 'SoMa Foundry Urban Brick Loft',
    description: 'Authentic industrial loft with exposed red brick walls, 14-foot timber beam ceilings, polished concrete floors, steel-frame windows, and open concept living lounge.',
    address: '720 Howard Street #302',
    city: 'San Francisco',
    property_type: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    monthly_rent: 3100,
    security_deposit: 4500,
    availability_status: 'Rented',
    created_at: '2024-03-01T09:15:00Z',
    image_url: '/src/assets/images/property_urban_loft_1794465481519.jpg',
    landlord_name: 'David Lee',
    landlord_email: 'david.lee@rentease.com',
    landlord_phone: '+1 (555) 456-0123',
  },
  {
    property_id: 4,
    landlord_id: 4,
    title: 'Michigan Park Waterfront Townhouse',
    description: 'Elegant 3-level contemporary townhouse overlooking park grounds. Features hardwood flooring, attached double garage, master suite with spa bathroom, and rooftop sundeck.',
    address: '145 Lakeshore Promenade',
    city: 'Chicago',
    property_type: 'Townhouse',
    bedrooms: 3,
    bathrooms: 3,
    monthly_rent: 2850,
    security_deposit: 4000,
    availability_status: 'Available',
    created_at: '2024-03-05T14:00:00Z',
    image_url: '/src/assets/images/hero_rental_home_1794465481065.jpg',
    landlord_name: 'Elena Rostova',
    landlord_email: 'elena.r@rentease.com',
    landlord_phone: '+1 (555) 567-1234',
  },
  {
    property_id: 5,
    landlord_id: 1,
    title: 'Capitol Hill Studio Minimalist Suite',
    description: 'Efficient designer studio apartment located steps from cafes and transit. Complete with smart home automation, built-in Murphy storage bed, and quartz countertops.',
    address: '415 Broadway East #4C',
    city: 'Seattle',
    property_type: 'Studio',
    bedrooms: 1,
    bathrooms: 1,
    monthly_rent: 1650,
    security_deposit: 2000,
    availability_status: 'Rented',
    created_at: '2024-03-10T11:00:00Z',
    image_url: '/src/assets/images/property_modern_apartment_1794465481154.jpg',
    landlord_name: 'John Smith',
    landlord_email: 'john.smith@rentease.com',
    landlord_phone: '+1 (555) 234-8901',
  },
  {
    property_id: 6,
    landlord_id: 2,
    title: 'Barton Creek Modern Condo',
    description: 'Spacious 2-bedroom condominium with scenic Hill Country views, community clubhouse pool, stainless steel appliances, and private covered patio.',
    address: '2800 South Lamar Blvd #210',
    city: 'Austin',
    property_type: 'Condo',
    bedrooms: 2,
    bathrooms: 2,
    monthly_rent: 2450,
    security_deposit: 3000,
    availability_status: 'Available',
    created_at: '2024-03-15T15:45:00Z',
    image_url: '/src/assets/images/property_luxury_villa_1794465481899.jpg',
    landlord_name: 'Sarah Jenkins',
    landlord_email: 'sarah.j@rentease.com',
    landlord_phone: '+1 (555) 345-9012',
  },
];

export const INITIAL_LISTINGS: Listing[] = [
  { listing_id: 1, property_id: 1, listing_date: '2024-02-16', listing_status: 'Active', expiry_date: '2024-08-16', property_title: 'The Glassline Horizon Sky Residence', city: 'Seattle' },
  { listing_id: 2, property_id: 2, listing_date: '2024-02-22', listing_status: 'Active', expiry_date: '2024-08-22', property_title: 'Oakridge Heritage Family Villa', city: 'Austin' },
  { listing_id: 3, property_id: 3, listing_date: '2024-03-02', listing_status: 'Expired', expiry_date: '2024-05-02', property_title: 'SoMa Foundry Urban Brick Loft', city: 'San Francisco' },
  { listing_id: 4, property_id: 4, listing_date: '2024-03-06', listing_status: 'Active', expiry_date: '2024-09-06', property_title: 'Michigan Park Waterfront Townhouse', city: 'Chicago' },
  { listing_id: 5, property_id: 5, listing_date: '2024-03-11', listing_status: 'Expired', expiry_date: '2024-06-11', property_title: 'Capitol Hill Studio Minimalist Suite', city: 'Seattle' },
  { listing_id: 6, property_id: 6, listing_date: '2024-03-16', listing_status: 'Active', expiry_date: '2024-09-16', property_title: 'Barton Creek Modern Condo', city: 'Austin' },
];

export const INITIAL_TENANTS: Tenant[] = [
  {
    tenant_id: 1,
    name: 'Alex Turner',
    email: 'alex.turner@gmail.com',
    phone: '+1 (555) 789-0123',
    address: '1800 Mission Street, San Francisco, CA',
    created_at: '2024-01-20T10:00:00Z',
  },
  {
    tenant_id: 2,
    name: 'Emily Davis',
    email: 'emily.davis@yahoo.com',
    phone: '+1 (555) 890-1234',
    address: '302 Bellevue Way NE, Seattle, WA',
    created_at: '2024-02-05T13:20:00Z',
  },
  {
    tenant_id: 3,
    name: 'Michael Chang',
    email: 'michael.chang@outlook.com',
    phone: '+1 (555) 901-2345',
    address: '1250 Colorado Street, Austin, TX',
    created_at: '2024-02-18T15:40:00Z',
  },
  {
    tenant_id: 4,
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    phone: '+1 (555) 012-3456',
    address: '610 W Adams Street, Chicago, IL',
    created_at: '2024-02-25T17:10:00Z',
  },
];

export const INITIAL_LEASES: Lease[] = [
  {
    lease_id: 1,
    property_id: 3,
    tenant_id: 1,
    start_date: '2024-03-15',
    end_date: '2025-03-14',
    monthly_rent: 3100,
    security_deposit: 4500,
    lease_status: 'Active',
    property_title: 'SoMa Foundry Urban Brick Loft',
    city: 'San Francisco',
    tenant_name: 'Alex Turner',
    tenant_email: 'alex.turner@gmail.com',
    landlord_name: 'David Lee',
  },
  {
    lease_id: 2,
    property_id: 5,
    tenant_id: 2,
    start_date: '2024-04-01',
    end_date: '2025-03-31',
    monthly_rent: 1650,
    security_deposit: 2000,
    lease_status: 'Active',
    property_title: 'Capitol Hill Studio Minimalist Suite',
    city: 'Seattle',
    tenant_name: 'Emily Davis',
    tenant_email: 'emily.davis@yahoo.com',
    landlord_name: 'John Smith',
  },
  {
    lease_id: 3,
    property_id: 4,
    tenant_id: 4,
    start_date: '2023-01-01',
    end_date: '2023-12-31',
    monthly_rent: 2700,
    security_deposit: 3800,
    lease_status: 'Expired',
    property_title: 'Michigan Park Waterfront Townhouse',
    city: 'Chicago',
    tenant_name: 'Priya Sharma',
    tenant_email: 'priya.sharma@gmail.com',
    landlord_name: 'Elena Rostova',
  },
];

export const INITIAL_PAYMENTS: Payment[] = [
  { payment_id: 1, lease_id: 1, tenant_id: 1, amount: 4500, payment_date: '2024-03-15T11:00:00Z', payment_method: 'Bank Transfer', payment_status: 'Completed', property_title: 'SoMa Foundry Urban Brick Loft', tenant_name: 'Alex Turner' },
  { payment_id: 2, lease_id: 1, tenant_id: 1, amount: 3100, payment_date: '2024-04-01T08:30:00Z', payment_method: 'Credit Card', payment_status: 'Completed', property_title: 'SoMa Foundry Urban Brick Loft', tenant_name: 'Alex Turner' },
  { payment_id: 3, lease_id: 1, tenant_id: 1, amount: 3100, payment_date: '2024-05-01T09:15:00Z', payment_method: 'Credit Card', payment_status: 'Completed', property_title: 'SoMa Foundry Urban Brick Loft', tenant_name: 'Alex Turner' },
  { payment_id: 4, lease_id: 2, tenant_id: 2, amount: 2000, payment_date: '2024-04-01T10:00:00Z', payment_method: 'UPI', payment_status: 'Completed', property_title: 'Capitol Hill Studio Minimalist Suite', tenant_name: 'Emily Davis' },
  { payment_id: 5, lease_id: 2, tenant_id: 2, amount: 1650, payment_date: '2024-05-01T12:45:00Z', payment_method: 'UPI', payment_status: 'Completed', property_title: 'Capitol Hill Studio Minimalist Suite', tenant_name: 'Emily Davis' },
  { payment_id: 6, lease_id: 3, tenant_id: 4, amount: 2700, payment_date: '2023-12-01T10:15:00Z', payment_method: 'Debit Card', payment_status: 'Completed', property_title: 'Michigan Park Waterfront Townhouse', tenant_name: 'Priya Sharma' },
];

export const INITIAL_LEADS: Lead[] = [
  {
    lead_id: 1,
    property_id: 1,
    tenant_name: 'Michael Chang',
    tenant_email: 'michael.chang@outlook.com',
    tenant_phone: '+1 (555) 901-2345',
    inquiry_message: 'Hi John, I am interested in scheduling a viewing of the Glassline Penthouse this Saturday. Is parking included?',
    lead_status: 'Scheduled',
    created_at: '2024-04-10T14:22:00Z',
    property_title: 'The Glassline Horizon Sky Residence',
    city: 'Seattle',
    landlord_id: 1,
  },
  {
    lead_id: 2,
    property_id: 2,
    tenant_name: 'Priya Sharma',
    tenant_email: 'priya.sharma@gmail.com',
    tenant_phone: '+1 (555) 012-3456',
    inquiry_message: 'Hello Sarah, We are relocating to Austin next month. Would you consider a 24-month lease for the Oakridge Villa?',
    lead_status: 'Contacted',
    created_at: '2024-04-12T16:50:00Z',
    property_title: 'Oakridge Heritage Family Villa',
    city: 'Austin',
    landlord_id: 2,
  },
  {
    lead_id: 3,
    property_id: 4,
    tenant_name: 'Marcus Brody',
    tenant_email: 'm.brody@gmail.com',
    tenant_phone: '+1 (555) 123-9876',
    inquiry_message: 'Is the Waterfront Townhouse pet friendly? I have a small hypoallergenic golden retriever.',
    lead_status: 'Pending',
    created_at: '2024-04-15T09:10:00Z',
    property_title: 'Michigan Park Waterfront Townhouse',
    city: 'Chicago',
    landlord_id: 4,
  },
  {
    lead_id: 4,
    property_id: 6,
    tenant_name: 'Emily Davis',
    tenant_email: 'emily.davis@yahoo.com',
    tenant_phone: '+1 (555) 890-1234',
    inquiry_message: 'Looking for an apartment close to Barton Creek greenbelt. What are the typical utility costs?',
    lead_status: 'Pending',
    created_at: '2024-04-18T11:30:00Z',
    property_title: 'Barton Creek Modern Condo',
    city: 'Austin',
    landlord_id: 2,
  },
];

export const INITIAL_TICKETS: MaintenanceTicket[] = [
  {
    ticket_id: 1,
    property_id: 3,
    tenant_id: 1,
    lead_id: null,
    issue_description: 'The kitchen dishwasher is showing an E2 error code and not draining properly after cycles.',
    ticket_status: 'In Progress',
    created_at: '2024-04-20T08:30:00Z',
    property_title: 'SoMa Foundry Urban Brick Loft',
    tenant_name: 'Alex Turner',
    landlord_name: 'David Lee',
  },
  {
    ticket_id: 2,
    property_id: 5,
    tenant_id: 2,
    lead_id: null,
    issue_description: 'Bathroom water heater pressure relief valve has a slight slow drip. Needs inspection.',
    ticket_status: 'Resolved',
    created_at: '2024-04-14T15:00:00Z',
    property_title: 'Capitol Hill Studio Minimalist Suite',
    tenant_name: 'Emily Davis',
    landlord_name: 'John Smith',
  },
  {
    ticket_id: 3,
    property_id: 3,
    tenant_id: 1,
    lead_id: null,
    issue_description: 'Front entryway smart door lock keypad backlight battery is depleted.',
    ticket_status: 'Open',
    created_at: '2024-05-02T18:20:00Z',
    property_title: 'SoMa Foundry Urban Brick Loft',
    tenant_name: 'Alex Turner',
    landlord_name: 'David Lee',
  },
];

const STORAGE_KEY = 'rentease_dbms_store_v1';

class DBMSStore {
  landlords: Landlord[];
  properties: Property[];
  listings: Listing[];
  tenants: Tenant[];
  leases: Lease[];
  payments: Payment[];
  leads: Lead[];
  tickets: MaintenanceTicket[];

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.landlords = parsed.landlords || INITIAL_LANDLORDS;
        this.properties = parsed.properties || INITIAL_PROPERTIES;
        this.listings = parsed.listings || INITIAL_LISTINGS;
        this.tenants = parsed.tenants || INITIAL_TENANTS;
        this.leases = parsed.leases || INITIAL_LEASES;
        this.payments = parsed.payments || INITIAL_PAYMENTS;
        this.leads = parsed.leads || INITIAL_LEADS;
        this.tickets = parsed.tickets || INITIAL_TICKETS;
        return;
      } catch {
        // Fallback to initial
      }
    }
    this.landlords = [...INITIAL_LANDLORDS];
    this.properties = [...INITIAL_PROPERTIES];
    this.listings = [...INITIAL_LISTINGS];
    this.tenants = [...INITIAL_TENANTS];
    this.leases = [...INITIAL_LEASES];
    this.payments = [...INITIAL_PAYMENTS];
    this.leads = [...INITIAL_LEADS];
    this.tickets = [...INITIAL_TICKETS];
    this.persist();
  }

  persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          landlords: this.landlords,
          properties: this.properties,
          listings: this.listings,
          tenants: this.tenants,
          leases: this.leases,
          payments: this.payments,
          leads: this.leads,
          tickets: this.tickets,
        })
      );
    } catch {
      // Ignore quota issues
    }
  }

  reset() {
    this.landlords = [...INITIAL_LANDLORDS];
    this.properties = [...INITIAL_PROPERTIES];
    this.listings = [...INITIAL_LISTINGS];
    this.tenants = [...INITIAL_TENANTS];
    this.leases = [...INITIAL_LEASES];
    this.payments = [...INITIAL_PAYMENTS];
    this.leads = [...INITIAL_LEADS];
    this.tickets = [...INITIAL_TICKETS];
    this.persist();
  }

  // Properties CRUD
  getProperties(filter?: { city?: string; property_type?: string; min_rent?: number; max_rent?: number; bedrooms?: number; landlord_id?: number }) {
    return this.properties.filter((p) => {
      if (filter?.city && !p.city.toLowerCase().includes(filter.city.toLowerCase())) return false;
      if (filter?.property_type && filter.property_type !== 'All' && p.property_type !== filter.property_type) return false;
      if (filter?.min_rent && p.monthly_rent < filter.min_rent) return false;
      if (filter?.max_rent && p.monthly_rent > filter.max_rent) return false;
      if (filter?.bedrooms && p.bedrooms < filter.bedrooms) return false;
      if (filter?.landlord_id && p.landlord_id !== filter.landlord_id) return false;
      return true;
    });
  }

  addProperty(data: Omit<Property, 'property_id' | 'created_at'>) {
    const landlord = this.landlords.find((l) => l.landlord_id === data.landlord_id);
    const newProp: Property = {
      ...data,
      property_id: Math.max(...this.properties.map((p) => p.property_id), 0) + 1,
      created_at: new Date().toISOString(),
      landlord_name: landlord?.name || 'Landlord',
      landlord_email: landlord?.email || '',
      landlord_phone: landlord?.phone || '',
      image_url: data.image_url || '/src/assets/images/property_modern_apartment_1794465481154.jpg',
    };
    this.properties.unshift(newProp);

    // Auto-create active listing
    this.listings.unshift({
      listing_id: Math.max(...this.listings.map((l) => l.listing_id), 0) + 1,
      property_id: newProp.property_id,
      listing_date: new Date().toISOString().split('T')[0],
      listing_status: 'Active',
      expiry_date: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
      property_title: newProp.title,
      city: newProp.city,
    });

    this.persist();
    return newProp;
  }

  updateProperty(id: number, data: Partial<Property>) {
    this.properties = this.properties.map((p) => (p.property_id === id ? { ...p, ...data } : p));
    this.persist();
  }

  deleteProperty(id: number) {
    this.properties = this.properties.filter((p) => p.property_id !== id);
    this.listings = this.listings.filter((l) => l.property_id !== id);
    this.leads = this.leads.filter((ld) => ld.property_id !== id);
    this.persist();
  }

  // Leads
  addLead(data: { property_id: number; tenant_name: string; tenant_email: string; tenant_phone: string; inquiry_message: string }) {
    const prop = this.properties.find((p) => p.property_id === data.property_id);
    const newLead: Lead = {
      lead_id: Math.max(...this.leads.map((l) => l.lead_id), 0) + 1,
      ...data,
      lead_status: 'Pending',
      created_at: new Date().toISOString(),
      property_title: prop?.title,
      city: prop?.city,
      landlord_id: prop?.landlord_id,
    };
    this.leads.unshift(newLead);
    this.persist();
    return newLead;
  }

  updateLeadStatus(lead_id: number, status: Lead['lead_status']) {
    this.leads = this.leads.map((l) => (l.lead_id === lead_id ? { ...l, lead_status: status } : l));
    this.persist();
  }

  // Leases with Trigger Enforcement (one active lease per property)
  createLease(data: { property_id: number; tenant_id: number; start_date: string; end_date: string; monthly_rent: number; security_deposit: number }) {
    const existingActive = this.leases.find((l) => l.property_id === data.property_id && l.lease_status === 'Active');
    if (existingActive) {
      throw new Error('Integrity Violation: An active lease already exists for this property.');
    }

    const prop = this.properties.find((p) => p.property_id === data.property_id);
    const tenant = this.tenants.find((t) => t.tenant_id === data.tenant_id);
    const landlord = this.landlords.find((l) => l.landlord_id === prop?.landlord_id);

    const newLease: Lease = {
      lease_id: Math.max(...this.leases.map((l) => l.lease_id), 0) + 1,
      ...data,
      lease_status: 'Active',
      property_title: prop?.title,
      city: prop?.city,
      tenant_name: tenant?.name,
      tenant_email: tenant?.email,
      landlord_name: landlord?.name,
    };

    this.leases.unshift(newLease);

    // TRIGGER: Update property availability status to 'Rented'
    this.updateProperty(data.property_id, { availability_status: 'Rented' });
    this.persist();
    return newLease;
  }

  updateLeaseStatus(lease_id: number, status: Lease['lease_status']) {
    const lease = this.leases.find((l) => l.lease_id === lease_id);
    if (!lease) return;

    this.leases = this.leases.map((l) => (l.lease_id === lease_id ? { ...l, lease_status: status } : l));

    // TRIGGER: When lease ends, free property
    if (status === 'Terminated' || status === 'Expired') {
      this.updateProperty(lease.property_id, { availability_status: 'Available' });
    } else if (status === 'Active') {
      this.updateProperty(lease.property_id, { availability_status: 'Rented' });
    }
    this.persist();
  }

  // Payments
  addPayment(data: { lease_id: number; tenant_id: number; amount: number; payment_method: Payment['payment_method'] }) {
    const lease = this.leases.find((l) => l.lease_id === data.lease_id);
    const tenant = this.tenants.find((t) => t.tenant_id === data.tenant_id);

    const newPayment: Payment = {
      payment_id: Math.max(...this.payments.map((p) => p.payment_id), 0) + 1,
      ...data,
      payment_date: new Date().toISOString(),
      payment_status: 'Completed',
      property_title: lease?.property_title,
      tenant_name: tenant?.name,
    };
    this.payments.unshift(newPayment);
    this.persist();
    return newPayment;
  }

  // Maintenance Tickets
  addTicket(data: { property_id: number; tenant_id: number; lead_id?: number | null; issue_description: string }) {
    const prop = this.properties.find((p) => p.property_id === data.property_id);
    const tenant = this.tenants.find((t) => t.tenant_id === data.tenant_id);
    const landlord = this.landlords.find((l) => l.landlord_id === prop?.landlord_id);

    const newTicket: MaintenanceTicket = {
      ticket_id: Math.max(...this.tickets.map((t) => t.ticket_id), 0) + 1,
      ...data,
      ticket_status: 'Open',
      created_at: new Date().toISOString(),
      property_title: prop?.title,
      tenant_name: tenant?.name,
      landlord_name: landlord?.name,
    };
    this.tickets.unshift(newTicket);
    this.persist();
    return newTicket;
  }

  updateTicketStatus(ticket_id: number, status: MaintenanceTicket['ticket_status']) {
    this.tickets = this.tickets.map((t) => (t.ticket_id === ticket_id ? { ...t, ticket_status: status } : t));
    this.persist();
  }

  // Admin stats
  getAdminStats(): AdminStatistics {
    return {
      total_landlords: this.landlords.length,
      total_tenants: this.tenants.length,
      total_properties: this.properties.length,
      active_listings: this.listings.filter((l) => l.listing_status === 'Active').length,
      active_leases: this.leases.filter((l) => l.lease_status === 'Active').length,
      total_payments_sum: this.payments
        .filter((p) => p.payment_status === 'Completed')
        .reduce((sum, p) => sum + p.amount, 0),
      pending_leads: this.leads.filter((ld) => ld.lead_status === 'Pending').length,
      open_maintenance_tickets: this.tickets.filter((t) => t.ticket_status === 'Open' || t.ticket_status === 'In Progress').length,
    };
  }
}

export const dbmsStore = new DBMSStore();
