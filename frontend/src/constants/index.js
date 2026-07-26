export const ML_SERVER_DEFAULT = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
export const API_URL_DEFAULT = ML_SERVER_DEFAULT;

export const DEFAULT_DATASETS = [
    {
        id: 'ds-metal-sheets',
        name: 'Industrial Metal Sheets',
        description: 'Detects dents, cracks, scratches, and stains on rolled sheet metal.',
        category: 'Manufacturing',
        imagesCount: 1420,
        categories: ['crack', 'dent', 'scratch', 'stain', 'normal'],
        created: '2026-06-15'
    },
    {
        id: 'ds-pcb-soldering',
        name: 'PCB Soldering Defect Dataset',
        description: 'Identifies bridges, missing components, and solder balls on printed circuit boards.',
        category: 'Electronics',
        imagesCount: 820,
        categories: ['missing_component', 'solder_bridge', 'solder_ball', 'normal'],
        created: '2026-07-02'
    },
    {
        id: 'ds-concrete-cracks',
        name: 'Concrete Surface Cracks (CIVIL)',
        description: 'Analyzes structural crack patterns on bridges, walls, and pillars.',
        category: 'Infrastructure',
        imagesCount: 2200,
        categories: ['crack', 'spalling', 'weathering', 'normal'],
        created: '2026-05-18'
    },
    {
        id: 'ds-textile-weaving',
        name: 'Textile Weaving Quality Control',
        description: 'Detects fabric defects such as weft slips, warp breaks, and oil droplets.',
        category: 'Textile',
        imagesCount: 1100,
        categories: ['hole', 'oil_stain', 'warp_break', 'normal'],
        created: '2026-07-10'
    }
];

export const SYSTEM_ROLE_PERMISSIONS = {
    Admin: ['manage_users', 'change_settings', 'delete_history', 'run_detections', 'view_reports'],
    Researcher: ['run_detections', 'view_reports', 'view_history'],
    Operator: ['run_detections', 'view_reports', 'view_history']
};

export const INITIAL_USERS = [
    { id: '1', name: 'Ramya S.', email: 'admin@visiontext.ai', role: 'admin', avatar: null, active: true },
    { id: '2', name: 'John Doe', email: 'john@visiontext.ai', role: 'operator', avatar: null, active: true },
    { id: '3', name: 'Sarah Miller', email: 'sarah@visiontext.ai', role: 'viewer', avatar: null, active: false }
];
