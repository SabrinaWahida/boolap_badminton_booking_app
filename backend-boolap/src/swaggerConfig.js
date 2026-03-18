import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Boolap API',
      version: '1.0.0',
      description: 'API documentation for the Boolap backend application.',
    },
    tags: [
      {
        name: 'Auth',
        description: 'Authentication'
      },{
        name: 'Profile',
        description: "User's own profile management"
      },
      {
        name: 'Arenas',
        description: 'Arena information and schedules'
      },
      {
        name: 'Bookings',
        description: 'Booking management'
      },
      {
        name: 'Admin Arenas',
        description: 'Arena management for admins'
      },
      {
        name: 'Admin Bookings',
        description: 'Booking management for admins'
      },
      {
        name: 'Admin Users',
        description: 'User management for admins'
      },
      {
        name: 'Public Bookings',
        description: 'Publicly accessible booking information'
      }
    ],
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/**/*.js'], // Path to the API docs
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
