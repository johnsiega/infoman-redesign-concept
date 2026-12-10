// Parse at import, so bad content fails `astro build`.
import { site, product, job, service, client } from './schemas';
import siteJson from './site.json';
import productsJson from './products.json';
import servicesJson from './services.json';
import clientsJson from './clients.json';
import jobsJson from './jobs.json';

export const siteInfo = site.parse(siteJson);
export const products = product.array().parse(productsJson);
export const services = service.array().parse(servicesJson);
export const clients = client.array().parse(clientsJson);
export const jobs = job.array().parse(jobsJson);
