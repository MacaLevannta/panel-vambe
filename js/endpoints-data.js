const SECTIONS = [
  {
    id: "home",
    title: "Home",
    home: true,
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Métricas de contactos, tiempos de respuesta y distribución de conversaciones.",
    endpoints: [
      {
        id: "contacts-by-status",
        method: "GET",
        path: "/api/public/analytics/contacts/by-status",
        title: "Get contacts by status",
        description: "Returns contacts filtered by status and calculates how long they have been waiting.",
        params: [
          { name: "page",       type: "number", required: true,  placeholder: "1",           description: "Page number" },
          { name: "channel",    type: "select", required: true,  description: "Communication channel",
            options: ["whatsapp","playground","instagram","webchat","web-whatsapp","messenger","sms"] },
          { name: "pipelineId", type: "text",   required: true,  placeholder: "Pipeline UUID", description: "Pipeline ID" },
          { name: "status",     type: "select", required: true,  description: "Contact status",
            options: ["unattended","attended","ai-attended","ai-away"] },
          { name: "orderBy",    type: "select", required: false, description: "Sort field",
            options: ["contact_created_at","ticket_created_at","last_inbound_message","last_outbound_message","id"] },
        ],
      },
      {
        id: "avg-first-response",
        method: "GET",
        path: "/api/analytics/team/snapshot/average-first-response-time", // confirmed
        title: "Get average first response time",
        description: "Returns the average time of the first response per contact within a date range.",
        params: [
          { name: "startDate",       type: "date",     required: false, description: "Start date" },
          { name: "endDate",         type: "date",     required: false, description: "End date" },
          { name: "pipelineId",      type: "text",     required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
          { name: "hideArchived",    type: "checkbox", required: false, description: "Exclude archived conversations" },
          { name: "hideUnassigned",  type: "checkbox", required: false, description: "Exclude unassigned conversations" },
        ],
      },
      {
        id: "response-time-stats",
        method: "GET",
        path: "/api/analytics/team/snapshot/response-time-statistics", // confirmed
        title: "Get response-time statistics",
        description: "Returns median, p90 and average waiting time.",
        params: [
          { name: "startDate",      type: "date",     required: false, description: "Start date" },
          { name: "endDate",        type: "date",     required: false, description: "End date" },
          { name: "pipelineId",     type: "text",     required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
          { name: "hideArchived",   type: "checkbox", required: false, description: "Exclude archived conversations" },
          { name: "hideUnassigned", type: "checkbox", required: false, description: "Exclude unassigned conversations" },
        ],
      },
      {
        id: "unanswered-details",
        method: "GET",
        path: "/api/analytics/team/snapshot/unanswered-conversations-details", // path from llms.txt
        title: "Get detailed unanswered conversations",
        description: "Returns detailed information about open conversations without responses.",
        params: [
          { name: "startDate",  type: "date", required: false, description: "Start date" },
          { name: "endDate",    type: "date", required: false, description: "End date" },
          { name: "pipelineId", type: "text", required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
        ],
      },
      {
        id: "pipeline-distribution",
        method: "GET",
        path: "/api/analytics/team/snapshot/pipeline-distribution", // confirmed
        title: "Get pipeline distribution",
        description: "Distribution of open conversations across different pipelines.",
        params: [
          { name: "pipelineId", type: "text", required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
        ],
      },
      {
        id: "team-member-distribution",
        method: "GET",
        path: "/api/analytics/team/snapshot/agent-distribution", // confirmed
        title: "Get team member distribution",
        description: "Returns the distribution of open conversations across different agents.",
        params: [
          { name: "pipelineId", type: "text", required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
        ],
      },
      {
        id: "unanswered-count",
        method: "GET",
        path: "/api/analytics/team/snapshot/unanswered-conversations", // confirmed
        title: "Get unanswered conversations count",
        description: "Returns the count of currently unanswered conversations.",
        params: [
          { name: "pipelineId", type: "text", required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
        ],
      },
    ],
  },
  {
    id: "assistant-documents",
    title: "Assistant Documents",
    description: "Carpetas de base de conocimiento que usa el asistente de IA.",
    endpoints: [
      {
        id: "get-folders",
        method: "GET",
        path: "/api/public/assistant-documents/folders",
        title: "Get all folders",
        description: "Retrieve all knowledge base folders for your organization.",
        params: [],
      },
    ],
  },
  {
    id: "campaigns",
    title: "Campaigns",
    description: "Gestión y seguimiento de campañas de marketing y sus listas de contactos.",
    endpoints: [
      {
        id: "get-campaigns",
        method: "GET",
        path: "/api/public/campaign",
        title: "Get campaigns",
        description: "Get campaigns for the user with filtering and pagination support.",
        params: [
          { name: "cursor",            type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",             type: "number", required: false, placeholder: "10",    description: "Results per page (1-50)" },
          { name: "title",             type: "text",   required: false, placeholder: "Black Friday...", description: "Filter by campaign title" },
          { name: "status",            type: "select", required: false, description: "Filter by status",
            options: ["pending","scheduled","sending","sent","paused"] },
          { name: "sort_by",           type: "select", required: false, description: "Sort field",
            options: ["created_at","sent_at","status"] },
          { name: "sort_order",        type: "select", required: false, description: "Sort direction",
            options: ["ASC","DESC"] },
        ],
      },
      {
        id: "campaign-contacts",
        method: "GET",
        path: "/api/public/campaign/contacts-send",
        title: "Get contacts send in a campaign",
        description: "Retrieve the list of contacts that were sent a specific campaign.",
        params: [
          { name: "campaignId", type: "text",   required: true,  placeholder: "Campaign UUID", description: "Campaign ID" },
          { name: "cursor",     type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",      type: "number", required: false, placeholder: "10",            description: "Results per page" },
        ],
      },
    ],
  },
  {
    id: "channels",
    title: "Channels",
    description: "Configuración de canales de comunicación de la organización.",
    endpoints: [
      {
        id: "channel-by-type",
        method: "GET",
        path: "/api/public/channels/by-type",
        title: "Retrieve channel by type",
        description: "Fetches the channel associated with the specified channel type.",
        params: [
          { name: "type", type: "select", required: true, description: "Channel type",
            options: ["whatsapp","instagram","webchat","web-whatsapp","messenger","sms","playground"] },
        ],
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    description: "Gestión y consulta de contactos, mensajes y conversaciones.",
    endpoints: [
      {
        id: "contacts-by-days",
        method: "GET",
        path: "/api/public/contacts",
        title: "Get contacts by days",
        description: "Retrieve contacts that had their last message within the specified number of days.",
        params: [
          { name: "days",               type: "number", required: true,  placeholder: "7",   description: "Number of days (1-365)" },
          { name: "stage_id",           type: "text",   required: false, placeholder: "Stage UUID",    description: "Filter by stage" },
          { name: "pipeline_id",        type: "text",   required: false, placeholder: "Pipeline UUID", description: "Filter by pipeline" },
          { name: "custom_field_key",   type: "text",   required: false, description: "Custom field key to filter by" },
          { name: "custom_field_value", type: "text",   required: false, description: "Custom field value to match" },
          { name: "entity_type",        type: "select", required: false, description: "Entity type for custom field",
            options: ["ticket","customer"] },
        ],
      },
      {
        id: "contact-info",
        method: "GET",
        path: "/api/public/contact/info",
        title: "Get info of an AI contact",
        description: "Retrieve detailed information about a specific contact.",
        params: [
          { name: "contactId", type: "text", required: true, placeholder: "Contact UUID", description: "Contact ID" },
        ],
      },
      {
        id: "contact-search",
        method: "GET",
        path: "/api/public/contact/search",
        title: "Search contacts by phone or email",
        description: "Find contacts by phone number or email address. At least one parameter required.",
        params: [
          { name: "phone", type: "text", required: false, placeholder: "+56912345678",    description: "Phone number" },
          { name: "email", type: "text", required: false, placeholder: "user@example.com", description: "Email address" },
        ],
      },
      {
        id: "contact-by-channel",
        method: "GET",
        path: "/api/public/contact/info",
        title: "Retrieve info by channel identifier",
        description: "Retrieve contact information using a channel-specific identifier.",
        params: [
          { name: "channelIdentifier", type: "text",   required: true, description: "Channel identifier (e.g. phone number)" },
          { name: "channel",           type: "select", required: true, description: "Channel type",
            options: ["whatsapp","instagram","webchat","web-whatsapp","messenger","sms"] },
        ],
      },
      {
        id: "contact-conversations",
        method: "GET",
        path: "/api/public/contact/conversations",
        title: "Retrieve conversations by AI contact",
        description: "Get all conversations for a specific contact.",
        params: [
          { name: "contactId", type: "text", required: true, placeholder: "Contact UUID", description: "Contact ID" },
        ],
      },
      {
        id: "contact-messages",
        method: "GET",
        path: "/api/public/contact/messages",
        title: "Retrieve messages by AI contact",
        description: "Get all messages for a specific contact.",
        params: [
          { name: "contactId", type: "text", required: true, placeholder: "Contact UUID", description: "Contact ID" },
        ],
      },
      {
        id: "contact-messages-paginated",
        method: "GET",
        path: "/api/public/contact/messages-paginated",
        title: "Retrieve messages by AI contact with pagination",
        description: "Get paginated messages for a specific contact.",
        params: [
          { name: "contactId", type: "text",   required: true,  placeholder: "Contact UUID", description: "Contact ID" },
          { name: "cursor",    type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",     type: "number", required: false, placeholder: "10",            description: "Results per page" },
        ],
      },
      {
        id: "contact-messages-by-conv",
        method: "GET",
        path: "/api/public/contact/messages",
        title: "Retrieve messages by conversation",
        description: "Get all messages within a specific conversation.",
        params: [
          { name: "conversationId", type: "text", required: true, placeholder: "Conversation UUID", description: "Conversation ID" },
        ],
      },
      {
        id: "contact-tags",
        method: "GET",
        path: "/api/public/contact/tags",
        title: "Get all tags for an AI contact",
        description: "Retrieve all tags configured for your organization.",
        params: [],
      },
    ],
  },
  {
    id: "pipelines",
    title: "Pipelines",
    description: "Consulta de pipelines y etapas de la organización.",
    endpoints: [
      {
        id: "get-pipelines",
        method: "GET",
        path: "/api/public/pipeline", // confirmed
        title: "Get Pipelines",
        description: "Retrieve pipelines based on the provided user.",
        params: [],
      },
    ],
  },
  {
    id: "tasks",
    title: "Tasks",
    description: "Consulta y filtrado de tareas asignadas al equipo.",
    endpoints: [
      {
        id: "get-tasks",
        method: "GET",
        path: "/api/public/tasks",
        title: "Get tasks",
        description: "Retrieves all tasks based on query parameters.",
        params: [
          { name: "fromDate",                  type: "date",     required: true,  description: "Start date for filtering" },
          { name: "toDate",                    type: "date",     required: true,  description: "End date for filtering" },
          { name: "searchFilter",              type: "text",     required: false, placeholder: "Search...", description: "Text search filter" },
          { name: "includeTasksWithoutDates",  type: "checkbox", required: false, description: "Include tasks without dates (default: true)" },
        ],
      },
    ],
  },
  {
    id: "templates",
    title: "Templates",
    description: "Plantillas de mensajes disponibles para la organización.",
    endpoints: [
      {
        id: "get-templates",
        method: "GET",
        path: "/api/public/templates",
        title: "Get templates",
        description: "Retrieve templates based on the provided query parameters.",
        params: [
          { name: "cursor", type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",  type: "number", required: false, placeholder: "10", description: "Results per page" },
        ],
      },
    ],
  },
  {
    id: "team-members",
    title: "Team Members",
    description: "Información de los integrantes del equipo de la organización.",
    endpoints: [
      {
        id: "get-team-members",
        method: "GET",
        path: "/api/public/team-members",
        title: "Get all team members",
        description: "Retrieve all team members in your organization.",
        params: [],
      },
    ],
  },
  {
    id: "webhooks",
    title: "Webhooks",
    description: "Configuración e historial de llamadas de webhooks.",
    endpoints: [
      {
        id: "get-webhooks",
        method: "GET",
        path: "/api/webhooks",
        title: "Get all webhooks for the authenticated user",
        description: "Get all webhooks for the authenticated user.",
        params: [
          { name: "includeDeleted", type: "checkbox", required: false, description: "Include soft-deleted webhooks" },
        ],
      },
      {
        id: "get-webhook-by-id",
        method: "GET",
        path: "/api/webhooks/:id",
        title: "Get a webhook by ID",
        description: "Retrieve a specific webhook by its ID.",
        params: [
          { name: "id", type: "text", required: true, placeholder: "Webhook UUID", description: "Webhook ID", isPathParam: true },
        ],
      },
      {
        id: "get-webhook-topics",
        method: "GET",
        path: "/api/webhooks/topics",
        title: "Get all available webhook topics",
        description: "Retrieve all available webhook event topics.",
        params: [],
      },
      {
        id: "get-webhook-history",
        method: "GET",
        path: "/api/webhooks/call-history",
        title: "Get webhook call history",
        description: "Retrieve the call history for webhooks.",
        params: [
          { name: "webhookId", type: "text",   required: false, description: "Filter by webhook ID" },
          { name: "cursor",    type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",     type: "number", required: false, placeholder: "10", description: "Results per page" },
        ],
      },
    ],
  },
  {
    id: "public-events",
    title: "Public Events",
    description: "Definiciones e instancias de eventos públicos.",
    endpoints: [
      {
        id: "event-by-key",
        method: "GET",
        path: "/api/public/public-events/by-key",
        title: "Get event by key",
        description: "Retrieve event information by event key and client.",
        params: [
          { name: "key", type: "text", required: true, placeholder: "event-key", description: "Event key" },
        ],
      },
      {
        id: "event-instance-by-id",
        method: "GET",
        path: "/api/public/public-events/instance",
        title: "Get event instance by ID",
        description: "Retrieve a specific event instance by its ID.",
        params: [
          { name: "id", type: "text", required: true, placeholder: "Instance UUID", description: "Event instance ID" },
        ],
      },
      {
        id: "event-instances-by-key",
        method: "GET",
        path: "/api/public/public-events/instances",
        title: "Get event instances by event key",
        description: "Retrieve all instances for a specific event key.",
        params: [
          { name: "key",    type: "text",   required: true,  placeholder: "event-key", description: "Event key" },
          { name: "cursor", type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",  type: "number", required: false, placeholder: "10", description: "Results per page" },
        ],
      },
    ],
  },
  {
    id: "event-metrics",
    title: "Event Metrics",
    description: "Analytics y métricas para eventos públicos y tracking de URLs.",
    endpoints: [
      {
        id: "event-metrics-by-key",
        method: "GET",
        path: "/api/public/public-event-metrics/by-event-key",
        title: "Get event metrics by event key",
        description: "Retrieve analytics and metrics for a specific event key.",
        params: [
          { name: "key",       type: "text", required: true,  placeholder: "event-key", description: "Event key" },
          { name: "startDate", type: "date", required: false, description: "Start date" },
          { name: "endDate",   type: "date", required: false, description: "End date" },
        ],
      },
      {
        id: "url-tracking-metrics",
        method: "GET",
        path: "/api/public/public-event-metrics/url-tracking",
        title: "Get URL tracking metrics",
        description: "Retrieve metrics for events that contain specific URL patterns.",
        params: [
          { name: "url",       type: "text", required: true,  placeholder: "https://example.com", description: "URL pattern to match" },
          { name: "startDate", type: "date", required: false, description: "Start date" },
          { name: "endDate",   type: "date", required: false, description: "End date" },
        ],
      },
    ],
  },
  {
    id: "booking",
    title: "Booking",
    description: "Disponibilidad, profesionales y tratamientos para reservas.",
    endpoints: [
      {
        id: "booking-url",
        method: "GET",
        path: "/api/public/apipublicbooking/url",
        title: "Get booking URL",
        description: "Retrieve the booking URL for your organization.",
        params: [],
      },
      {
        id: "booking-availabilities",
        method: "GET",
        path: "/api/public/apipublicbooking/availabilities",
        title: "Get availabilities",
        description: "Retrieve available booking slots.",
        params: [
          { name: "date",           type: "date", required: false, description: "Filter by date" },
          { name: "professionalId", type: "text", required: false, description: "Filter by professional ID" },
          { name: "treatmentId",    type: "text", required: false, description: "Filter by treatment ID" },
        ],
      },
      {
        id: "booking-prof-treatment",
        method: "GET",
        path: "/api/public/apipublicbooking/availabilities-professional-treatment",
        title: "Get professional availabilities",
        description: "Get availabilities filtered by professional and treatment.",
        params: [
          { name: "professionalId", type: "text", required: true,  description: "Professional ID" },
          { name: "treatmentId",    type: "text", required: true,  description: "Treatment ID" },
          { name: "date",           type: "date", required: false, description: "Filter by date" },
        ],
      },
      {
        id: "booking-location-treatment",
        method: "GET",
        path: "/api/public/apipublicbooking/availabilities-treatment-location",
        title: "Get location availabilities",
        description: "Get availabilities filtered by treatment and location.",
        params: [
          { name: "treatmentId", type: "text", required: true,  description: "Treatment ID" },
          { name: "locationId",  type: "text", required: true,  description: "Location ID" },
          { name: "date",        type: "date", required: false, description: "Filter by date" },
        ],
      },
      {
        id: "booking-professionals",
        method: "GET",
        path: "/api/public/apipublicbooking/professionals",
        title: "Get professionals",
        description: "Retrieve list of available professionals.",
        params: [],
      },
      {
        id: "booking-treatments",
        method: "GET",
        path: "/api/public/apipublicbooking/treatments",
        title: "Get treatments",
        description: "Retrieve list of available treatments.",
        params: [],
      },
    ],
  },
  {
    id: "products",
    title: "Products",
    description: "Bloques de productos para sincronización.",
    endpoints: [
      {
        id: "product-blocks",
        method: "GET",
        path: "/api/public/product/blocks",
        title: "Get product blocks to upsert products",
        description: "Get product blocks to upsert products.",
        params: [],
      },
    ],
  },
  {
    id: "orders",
    title: "Orders",
    description: "Información de órdenes y productos asociados.",
    endpoints: [
      {
        id: "get-order-product",
        method: "GET",
        path: "/api/public/order/product",
        title: "Get product",
        description: "Retrieve product information for an order.",
        params: [
          { name: "productId", type: "text", required: false, description: "Product ID" },
        ],
      },
    ],
  },
  {
    id: "tags",
    title: "Tags",
    description: "Etiquetas configuradas para la organización.",
    endpoints: [
      {
        id: "get-tags",
        method: "GET",
        path: "/api/public/tags",
        title: "Get all tags",
        description: "Retrieve all tags configured for your organization.",
        params: [],
      },
    ],
  },
  {
    id: "ticket-feedback",
    title: "Ticket Feedback",
    description: "Registros de feedback de clientes con filtrado y paginación.",
    endpoints: [
      {
        id: "list-feedbacks",
        method: "GET",
        path: "/api/public/ticket-feedback",
        title: "List ticket feedbacks",
        description: "Retrieve paginated ticket feedback records with optional filtering.",
        params: [
          { name: "cursor", type: "number", required: false, description: "Pagination cursor" },
          { name: "limit",  type: "number", required: false, placeholder: "10", description: "Results per page" },
        ],
      },
    ],
  },
  {
    id: "search",
    title: "Search",
    description: "Búsqueda full-text, vectorial e híbrida sobre el contenido.",
    endpoints: [
      {
        id: "full-text-search",
        method: "GET",
        path: "/api/public/turbopuffer/full-text-search",
        title: "Full-text search",
        description: "Performs BM25 full-text search.",
        params: [
          { name: "query", type: "text",   required: true,  placeholder: "Search query...", description: "Search query" },
          { name: "limit", type: "number", required: false, placeholder: "10",              description: "Max results" },
        ],
      },
      {
        id: "vector-search",
        method: "GET",
        path: "/api/public/turbopuffer/vector-search",
        title: "Vector search",
        description: "Performs k-NN vector similarity search.",
        params: [
          { name: "query", type: "text",   required: true,  placeholder: "Search query...", description: "Search query" },
          { name: "limit", type: "number", required: false, placeholder: "10",              description: "Max results" },
        ],
      },
      {
        id: "hybrid-search",
        method: "GET",
        path: "/api/public/turbopuffer/hybrid-search",
        title: "Hybrid search",
        description: "Performs a hybrid search combining vector similarity and BM25 text matching.",
        params: [
          { name: "query", type: "text",   required: true,  placeholder: "Search query...", description: "Search query" },
          { name: "limit", type: "number", required: false, placeholder: "10",              description: "Max results" },
        ],
      },
    ],
  },
  {
    id: "text-classifier",
    title: "Text Classifier",
    description: "Clasificación aleatoria de texto para pruebas.",
    endpoints: [
      {
        id: "classifier-random",
        method: "GET",
        path: "/api/public/apitext-classifier-random",
        title: "Get classifier random",
        description: "Retrieve a random text classification result.",
        params: [],
      },
    ],
  },
  {
    id: "whatsapp-contact",
    title: "WhatsApp Contact",
    description: "Deprecated — usar endpoints de Contact en su lugar.",
    deprecated: true,
    endpoints: [
      {
        id: "wa-get-contacts",
        method: "GET",
        path: "/api/public/whatsapp-contact/contacts",
        title: "Get contacts",
        description: "Get the contacts where the last message was in the last X days. (Deprecated)",
        params: [
          { name: "days", type: "number", required: true, placeholder: "7", description: "Number of days" },
        ],
      },
    ],
  },
];
