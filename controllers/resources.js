import { makeCrud } from './crudFactory.js';
import { Service } from '../models/Service.js';
import { PricingPackage } from '../models/PricingPackage.js';
import { Testimonial } from '../models/Testimonial.js';
import { Software } from '../models/Software.js';

export const serviceCrud = makeCrud({
  Model: Service, entity: 'Service', searchFields: ['title', 'description'], filterFields: ['isActive'],
  publicFilter: { isActive: true },
});

export const pricingCrud = makeCrud({
  Model: PricingPackage, entity: 'PricingPackage', searchFields: ['name'], filterFields: ['isActive'],
  publicFilter: { isActive: true }, defaultSort: 'displayOrder price',
});

export const testimonialCrud = makeCrud({
  Model: Testimonial, entity: 'Testimonial', searchFields: ['clientName', 'review', 'projectType'], filterFields: ['isApproved'],
  publicFilter: { isApproved: true }, defaultSort: 'displayOrder -createdAt',
});

export const softwareCrud = makeCrud({
  Model: Software, entity: 'Software', searchFields: ['name'], filterFields: ['isActive'],
  publicFilter: { isActive: true },
});
