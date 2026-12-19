export const collection = ({
    date = 'NOw',
    types = [], 
    tags = [],
    defaultType = null,
} = {}) => {
    return {
        date, types, tags, defaultType,
    }
}

export const collections = {
    '': {
        types: ['all'] 
    },
	'tasks': { 
        label: 'tasks',
        types: ['tasks'],
        date: [ 'today', 'today' ],
    },
	'projects': { 
        label: 'projects',
        types: ['projects'] 
    },
	'library': { 
        label: 'Library',
        types: ['document', 'note', 'link', 'video', 'image'],
        tags: ['all'],
        defaultType: 'document',
    },
    'health': { 
        label: 'health',
        types: ['document', 'note', 'link', 'video', 'image'],
        tags: ['health'],
        defaultType: 'document',
    },
    'money': { 
        label: 'money',
        types: ['document', 'note', 'link', 'video', 'image'],
        tags: ['money'],
        defaultType: 'document',
    },
    'settings': {
        label: 'Settings',
        types: ['component'],
        itemSlugs: { component: 'tags' },
    },
}