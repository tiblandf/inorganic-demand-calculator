// Scenario data
const scenarios = {
    'semantic-index': {
        contentId: 'semantic-index-content'
    },
    'copilot-expansion': {
        contentId: 'copilot-expansion-content'
    },
    'dataset-indexing': {
        contentId: 'dataset-indexing-content'
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Starting initialization');
    
    // DOM Elements (moved inside DOMContentLoaded)
    const tabButtons = document.querySelectorAll('.tab-button');
    const filterSelects = document.querySelectorAll('.filter-select');
    const searchInput = document.querySelector('.search-input');
    const projectRows = document.querySelectorAll('.project-row');
    const groupHeaders = document.querySelectorAll('.group-header');
    const changeSelects = document.querySelectorAll('.change-select');
    const navLinks = document.querySelectorAll('.nav-link');
    const scenarioContents = document.querySelectorAll('.scenario-content');
    
    console.log('Nav links found:', navLinks.length);
    console.log('Scenario contents found:', scenarioContents.length);
    
    initializeNavigation();
    initializeTabs();
    initializeFilters();
    initializeSearch();
    initializeProjectGroups();
    initializeCalculator();
    initializeFormInputs();
    
    // Handle initial scenario from URL hash
    const hash = window.location.hash.slice(1);
    console.log('URL hash:', hash);
    if (hash && scenarios[hash]) {
        switchScenario(hash);
    } else {
        console.log('Loading default scenario: semantic-index');
        switchScenario('semantic-index'); // Default scenario
    }
});

// Navigation functionality
function initializeNavigation() {
    console.log('Initializing navigation, found nav links:', navLinks.length);
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            console.log('Nav link clicked:', this.dataset.scenario);
            e.preventDefault();
            
            const scenario = this.dataset.scenario;
            switchScenario(scenario);
        });
    });
}

// Switch between scenarios
function switchScenario(scenarioKey) {
    console.log('Switching to scenario:', scenarioKey);
    console.log('Available scenarios:', Object.keys(scenarios));
    console.log('Target scenario config:', scenarios[scenarioKey]);
    
    // Update navigation active state
    navLinks.forEach(link => link.classList.remove('active'));
    const targetNavLink = document.querySelector(`[data-scenario="${scenarioKey}"]`);
    console.log('Target nav link found:', !!targetNavLink);
    if (targetNavLink) {
        targetNavLink.classList.add('active');
    }
    
    // Hide all scenario contents
    console.log('Found scenario contents:', scenarioContents.length);
    scenarioContents.forEach(content => {
        content.classList.remove('active');
        console.log('Hiding content:', content.id);
    });
    
    // Show selected scenario content
    const targetContent = document.getElementById(scenarios[scenarioKey].contentId);
    console.log('Target content element:', !!targetContent, scenarios[scenarioKey].contentId);
    if (targetContent) {
        targetContent.classList.add('active');
        console.log('Showed content:', targetContent.id);
    }
    
    // Update URL hash
    window.location.hash = scenarioKey;
}

// Form input functionality
function initializeFormInputs() {
    // Number inputs for calculations
    const numberInputs = document.querySelectorAll('input[type="number"]:not(.calculated-field)');
    numberInputs.forEach(input => {
        input.addEventListener('input', function() {
            updateCalculations();
        });
    });
    
    // Select inputs for calculations
    const selectInputs = document.querySelectorAll('.form-select');
    selectInputs.forEach(select => {
        select.addEventListener('change', function() {
            updateCalculations();
        });
    });
    
    // Initialize chunking ratio calculation
    const currentChunksInput = document.getElementById('current-chunks');
    const newChunksInput = document.getElementById('new-chunks');
    
    if (currentChunksInput && newChunksInput) {
        currentChunksInput.addEventListener('input', updateChunkingRatio);
        newChunksInput.addEventListener('input', updateChunkingRatio);
    }
}

// Update chunking ratio when chunks change
function updateChunkingRatio() {
    const currentChunks = parseInt(document.getElementById('current-chunks')?.value || 1);
    const newChunks = parseInt(document.getElementById('new-chunks')?.value || 1);
    const chunkingRatioField = document.getElementById('chunking-ratio');
    
    if (chunkingRatioField && currentChunks > 0) {
        const ratio = newChunks / currentChunks;
        chunkingRatioField.value = ratio.toFixed(2);
    }
}

// Update calculations based on form inputs
function updateCalculations() {
    const activeScenario = document.querySelector('.nav-link.active').dataset.scenario;
    
    switch(activeScenario) {
        case 'semantic-index':
            updateSemanticIndexCalculations();
            break;
        case 'copilot-expansion':
            updateCopilotCalculations();
            break;
        case 'dataset-indexing':
            updateDatasetCalculations();
            break;
    }
}

// Semantic Index calculations
function updateSemanticIndexCalculations() {
    // Get form values
    const userCount = parseInt(document.getElementById('user-count')?.value || 1000);
    const environment = document.getElementById('environment')?.value;
    const scenario = document.getElementById('scenario')?.value;
    const embeddingModel = document.getElementById('embedding-model')?.value;
    const newEmbeddingModel = document.getElementById('new-embedding-model')?.value;
    const currentChunks = parseInt(document.getElementById('current-chunks')?.value || 4);
    const newChunks = parseInt(document.getElementById('new-chunks')?.value || 6);
    const bufferRate = parseFloat(document.getElementById('buffer-rate')?.value || 1.2);
    
    // Calculate index size per user
    const indexSizePerUser = calculateIndexSizePerUser(environment, scenario, embeddingModel);
    const indexSizeField = document.getElementById('index-size-per-user');
    if (indexSizeField) {
        indexSizeField.value = indexSizePerUser;
    }
    
    // Calculate embedding ratio based on model selection
    const embeddingRatio = calculateEmbeddingRatio(embeddingModel, newEmbeddingModel);
    const embeddingRatioField = document.getElementById('embedding-ratio');
    if (embeddingRatioField) {
        embeddingRatioField.value = embeddingRatio.toFixed(2);
    }
    
    // Calculate chunking ratio
    const chunkingRatio = newChunks / currentChunks;
    const chunkingRatioField = document.getElementById('chunking-ratio');
    if (chunkingRatioField) {
        chunkingRatioField.value = chunkingRatio.toFixed(2);
    }
    
    // Update resource calculations in the right panel
    updateSemanticIndexResults(userCount, indexSizePerUser, embeddingRatio, chunkingRatio, bufferRate);
}

// Calculate index size per user based on selections
function calculateIndexSizePerUser(environment, scenario, embeddingModel) {
    // Base sizes in MB
    const baseSizes = {
        'email-search': 45,
        'document-retrieval': 120,
        'code-search': 85,
        'chat-history': 25,
        'knowledge-base': 180
    };
    
    // Environment multipliers
    const envMultipliers = {
        'production': 1.2,
        'staging': 1.0,
        'development': 0.8,
        'test': 0.6
    };
    
    // Embedding model multipliers
    const modelMultipliers = {
        'text-embedding-ada-002': 1.0,
        'text-embedding-3-small': 0.85,
        'text-embedding-3-large': 1.4,
        'e5-large-v2': 1.1,
        'multilingual-e5-large': 1.3
    };
    
    const baseSize = baseSizes[scenario] || 100;
    const envMultiplier = envMultipliers[environment] || 1.0;
    const modelMultiplier = modelMultipliers[embeddingModel] || 1.0;
    
    const calculatedSize = Math.round(baseSize * envMultiplier * modelMultiplier);
    
    return `${calculatedSize} MB`;
}

// Calculate embedding ratio based on model selection
function calculateEmbeddingRatio(currentModel, newModel) {
    // Simulate embedding ratios between different models
    const embeddingRatios = {
        'text-embedding-ada-002': {
            'text-embedding-3-small': 0.85,
            'text-embedding-3-large': 1.25,
            'e5-large-v2': 0.92,
            'multilingual-e5-large': 1.15
        },
        'text-embedding-3-small': {
            'text-embedding-ada-002': 1.18,
            'text-embedding-3-large': 1.47,
            'e5-large-v2': 1.08,
            'multilingual-e5-large': 1.35
        },
        'text-embedding-3-large': {
            'text-embedding-ada-002': 0.80,
            'text-embedding-3-small': 0.68,
            'e5-large-v2': 0.73,
            'multilingual-e5-large': 0.92
        },
        'e5-large-v2': {
            'text-embedding-ada-002': 1.09,
            'text-embedding-3-small': 0.93,
            'text-embedding-3-large': 1.37,
            'multilingual-e5-large': 1.26
        },
        'multilingual-e5-large': {
            'text-embedding-ada-002': 0.87,
            'text-embedding-3-small': 0.74,
            'text-embedding-3-large': 1.09,
            'e5-large-v2': 0.79
        }
    };
    
    if (currentModel && newModel && embeddingRatios[currentModel] && embeddingRatios[currentModel][newModel]) {
        return embeddingRatios[currentModel][newModel];
    }
    
    // Default ratio if models not found or same model
    return currentModel === newModel ? 1.00 : 0.75;
}

// Update the results panel with calculated values
function updateSemanticIndexResults(userCount, indexSizePerUser, embeddingRatio, chunkingRatio, bufferRate) {
    // Calculate Inorganic Demand
    // Extract numeric value from index size (e.g., "85 MB" -> 85)
    let indexSizeValue = 0;
    if (typeof indexSizePerUser === 'string') {
        const match = indexSizePerUser.match(/(\d+(?:\.\d+)?)/);
        indexSizeValue = match ? parseFloat(match[1]) : 0;
    } else {
        indexSizeValue = parseFloat(indexSizePerUser) || 0;
    }
    
    // Ensure all values are valid numbers
    const validUserCount = isNaN(userCount) ? 1000 : userCount;
    const validEmbeddingRatio = isNaN(embeddingRatio) ? 0.75 : embeddingRatio;
    const validChunkingRatio = isNaN(chunkingRatio) ? 1.5 : chunkingRatio;
    const validBufferRate = isNaN(bufferRate) ? 1.2 : bufferRate;
    
    // Convert from MB to GB, then multiply by all factors
    const indexSizeInGB = indexSizeValue / 1024;
    const inorganicDemandGB = validUserCount * indexSizeInGB * validEmbeddingRatio * validChunkingRatio * validBufferRate;
    
    // Update Inorganic Demand field
    const inorganicDemandField = document.getElementById('inorganic-demand');
    if (inorganicDemandField) {
        inorganicDemandField.value = `${inorganicDemandGB.toFixed(2)} GB`;
    }
    
    // Calculate resource impacts
    const baseResourcesPerUser = {
        cpu: 0.5, // cores per user
        memory: 2.0, // GB per user
        storage: 0.01 // TB per user
    };
    
    // Apply ratios and buffer
    const totalResourceMultiplier = embeddingRatio * chunkingRatio * bufferRate;
    
    const newCPU = Math.round(userCount * baseResourcesPerUser.cpu * totalResourceMultiplier);
    const newMemory = Math.round(userCount * baseResourcesPerUser.memory * totalResourceMultiplier);
    const newStorage = Math.round(userCount * baseResourcesPerUser.storage * totalResourceMultiplier * 100) / 100;
    
    // Update the demand impact results
    const costRows = document.querySelectorAll('#semantic-index-content .cost-row');
    if (costRows.length >= 3) {
        // Update CPU row
        costRows[0].children[1].textContent = `${newCPU.toLocaleString()} Cores`;
        costRows[0].children[2].textContent = `+${newCPU.toLocaleString()} Cores`;
        
        // Update Memory row
        costRows[1].children[1].textContent = `${newMemory.toLocaleString()} GB`;
        costRows[1].children[2].textContent = `+${newMemory.toLocaleString()} GB`;
        
        // Update Storage row
        costRows[2].children[1].textContent = `${newStorage} TB`;
        costRows[2].children[2].textContent = `+${newStorage} TB`;
    }
    
    // Update cost impact
    const dailyCost = Math.round(newCPU * 0.05 + newMemory * 0.02 + newStorage * 50);
    const totalRow = document.querySelector('#semantic-index-content .cost-total');
    if (totalRow && totalRow.children.length >= 4) {
        totalRow.children[3].textContent = `Additional: $${dailyCost.toLocaleString()}/day`;
    }
}

// Copilot calculations
function updateCopilotCalculations() {
    // Get form values
    const userCount = parseInt(document.getElementById('copilot-user-count')?.value || 1000);
    const environment = document.getElementById('copilot-environment')?.value;
    const scenario = document.getElementById('copilot-scenario')?.value;
    const embeddingModel = document.getElementById('copilot-embedding-model')?.value;
    const newEmbeddingModel = document.getElementById('copilot-new-embedding-model')?.value;
    const currentChunks = parseInt(document.getElementById('copilot-current-chunks')?.value || 4);
    const newChunks = parseInt(document.getElementById('copilot-new-chunks')?.value || 6);
    const bufferRate = parseFloat(document.getElementById('copilot-buffer-rate')?.value || 1.2);
    
    // Calculate index size per user
    const indexSizePerUser = calculateIndexSizePerUser(environment, scenario, embeddingModel);
    const indexSizeField = document.getElementById('copilot-index-size-per-user');
    if (indexSizeField) {
        indexSizeField.value = indexSizePerUser;
    }
    
    // Calculate embedding ratio based on model selection
    const embeddingRatio = calculateEmbeddingRatio(embeddingModel, newEmbeddingModel);
    const embeddingRatioField = document.getElementById('copilot-embedding-ratio');
    if (embeddingRatioField) {
        embeddingRatioField.value = embeddingRatio.toFixed(2);
    }
    
    // Calculate chunking ratio
    const chunkingRatio = newChunks / currentChunks;
    const chunkingRatioField = document.getElementById('copilot-chunking-ratio');
    if (chunkingRatioField) {
        chunkingRatioField.value = chunkingRatio.toFixed(2);
    }
    
    // Update resource calculations in the right panel
    updateCopilotResults(userCount, indexSizePerUser, embeddingRatio, chunkingRatio, bufferRate);
}

// Update the Copilot results panel with calculated values
function updateCopilotResults(userCount, indexSizePerUser, embeddingRatio, chunkingRatio, bufferRate) {
    // Calculate Inorganic Demand
    // Extract numeric value from index size (e.g., "85 MB" -> 85)
    let indexSizeValue = 0;
    if (typeof indexSizePerUser === 'string') {
        const match = indexSizePerUser.match(/(\d+(?:\.\d+)?)/);
        indexSizeValue = match ? parseFloat(match[1]) : 0;
    } else {
        indexSizeValue = parseFloat(indexSizePerUser) || 0;
    }
    
    // Ensure all values are valid numbers
    const validUserCount = isNaN(userCount) ? 1000 : userCount;
    const validEmbeddingRatio = isNaN(embeddingRatio) ? 0.75 : embeddingRatio;
    const validChunkingRatio = isNaN(chunkingRatio) ? 1.5 : chunkingRatio;
    const validBufferRate = isNaN(bufferRate) ? 1.2 : bufferRate;
    
    // Convert from MB to GB, then multiply by all factors
    const indexSizeInGB = indexSizeValue / 1024;
    const inorganicDemandGB = validUserCount * indexSizeInGB * validEmbeddingRatio * validChunkingRatio * validBufferRate;
    
    // Update Inorganic Demand field
    const inorganicDemandField = document.getElementById('copilot-inorganic-demand');
    if (inorganicDemandField) {
        inorganicDemandField.value = `${inorganicDemandGB.toFixed(2)} GB`;
    }

    // Calculate and update Estimated Inorganic Demand field
    const estimatedSsdUsagePerUser = parseFloat(document.getElementById('copilot-estimated-usage')?.value || 1.2);
    const storageOptimizationRatio = parseFloat(document.getElementById('copilot-current-chunks')?.value || 0.65);
    const bufferRate = parseFloat(document.getElementById('copilot-current-queries')?.value || 3);

    // Estimated Inorganic Demand = Users × Estimated SSD Usage Per User × Storage Optimization Ratio × Buffer Rate
    const estimatedInorganicDemandGB = users * estimatedSsdUsagePerUser * storageOptimizationRatio * bufferRate;

    const estimatedInorganicDemandField = document.getElementById('copilot-estimated-inorganic-demand');
    if (estimatedInorganicDemandField) {
        estimatedInorganicDemandField.value = `${estimatedInorganicDemandGB.toFixed(2)} GB`;
    }
}

// Dataset indexing calculations
function updateDatasetCalculations() {
    const datasetSize = parseInt(document.querySelector('#dataset-indexing-content input[type="number"]')?.value || 500);
    const indexType = document.querySelector('#dataset-indexing-content .form-select')?.value || 'semantic';
    const priority = document.querySelectorAll('#dataset-indexing-content .form-select')[1]?.value || 'medium';
    
    // Calculate requirements based on dataset size and type
    const typeMultipliers = { standard: 1, semantic: 1.5, vector: 2, hybrid: 2.5 };
    const priorityMultipliers = { low: 0.7, medium: 1, high: 1.5 };
    
    const typeMult = typeMultipliers[indexType];
    const priorityMult = priorityMultipliers[priority];
    
    // Base requirements per TB
    const cpuPerTB = 300;
    const storageMultiplier = 0.4;
    
    const additionalCPU = Math.round(datasetSize * cpuPerTB * typeMult * priorityMult);
    const additionalStorage = Math.round(datasetSize * storageMultiplier * typeMult);
    const estimatedCost = Math.round(additionalCPU * 0.2 + additionalStorage * 30);
    
    // Calculate completion time
    const baseHours = 48;
    const timeHours = Math.round(baseHours * (datasetSize / 500) * typeMult / priorityMult);
    
    // Update metric cards
    const metricCards = document.querySelectorAll('#dataset-indexing-content .metric-card');
    if (metricCards.length >= 3) {
        metricCards[0].querySelector('.metric-value').textContent = `${(75000 + additionalCPU).toLocaleString()} Cores`;
        metricCards[0].querySelector('.metric-change').textContent = `+${Math.round((additionalCPU/75000)*100)}% spike`;
        
        metricCards[1].querySelector('.metric-value').textContent = `+${additionalStorage} TB`;
        metricCards[1].querySelector('.metric-change').textContent = `+${Math.round((additionalStorage/1200)*100)}% increase`;
        
        metricCards[2].querySelector('.metric-value').textContent = `$${estimatedCost.toLocaleString()}`;
    }
    
    // Update completion estimate
    const progressText = document.querySelector('#dataset-indexing-content .indexing-progress p');
    if (progressText) {
        progressText.textContent = `Estimated time: ${timeHours} hours`;
    }
}

// Helper function to update resource display
function updateResourceDisplay(contentId, resources) {
    const content = document.getElementById(contentId);
    const rows = content.querySelectorAll('.table-row');
    
    resources.forEach((resource, index) => {
        if (rows[index]) {
            const changeCell = rows[index].querySelector('.change-value');
            const updatedCell = rows[index].querySelector('.updated-value');
            
            if (changeCell) {
                changeCell.textContent = `+${(resource.change * 100).toFixed(1)}%`;
            }
            
            if (updatedCell) {
                updatedCell.textContent = `${resource.updated.toLocaleString()} ${resource.unit}`;
            }
        }
    });
}

// Tab functionality
function initializeTabs() {
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all tabs
            tabButtons.forEach(tab => tab.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Update cost calculations based on selected tab
            updateCostCalculations(this.textContent.toLowerCase());
        });
    });
}

// Filter functionality
function initializeFilters() {
    filterSelects.forEach(select => {
        select.addEventListener('change', function() {
            const filterType = this.previousElementSibling.textContent;
            const filterValue = this.value;
            
            console.log(`Filter changed: ${filterType} = ${filterValue}`);
            // Here you would implement actual filtering logic
            applyFilters();
        });
    });
    
    // Reset all filters button
    const resetButton = document.querySelector('.btn-link');
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            filterSelects.forEach(select => {
                select.selectedIndex = 0;
            });
            applyFilters();
        });
    }
}

// Search functionality
function initializeSearch() {
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            filterProjects(searchTerm);
        });
    }
}

// Project group collapse/expand
function initializeProjectGroups() {
    groupHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const group = this.parentElement;
            const rows = group.querySelectorAll('.project-row');
            const icon = this.querySelector('i');
            
            rows.forEach(row => {
                if (row.style.display === 'none') {
                    row.style.display = 'grid';
                    icon.classList.replace('fa-chevron-right', 'fa-chevron-down');
                } else {
                    row.style.display = 'none';
                    icon.classList.replace('fa-chevron-down', 'fa-chevron-right');
                }
            });
        });
    });
}

// Calculator functionality
function initializeCalculator() {
    changeSelects.forEach(select => {
        select.addEventListener('change', function() {
            updateResourceCalculations();
        });
    });
    
    // Radio button functionality
    const radioButtons = document.querySelectorAll('input[type="radio"]');
    radioButtons.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.name === 'manual-input') {
                toggleManualInput(this.value === 'yes');
            }
        });
    });
    
    // Semantic Index form listeners
    const semanticIndexInputs = [
        'user-count', 'environment', 'scenario', 'embedding-model', 
        'new-embedding-model', 'current-chunks', 'new-chunks', 'buffer-rate'
    ];
    
    semanticIndexInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', updateSemanticIndexCalculations);
            element.addEventListener('input', updateSemanticIndexCalculations);
        }
    });
    
    // Copilot Expansion form listeners
    const copilotInputs = [
        'copilot-user-count', 'copilot-environment', 'copilot-scenario', 'copilot-embedding-model', 
        'copilot-new-embedding-model', 'copilot-current-chunks', 'copilot-new-chunks', 'copilot-buffer-rate',
        'copilot-estimated-usage', 'copilot-current-queries', 'copilot-license-type'
    ];
    
    copilotInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', updateCopilotCalculations);
            element.addEventListener('input', updateCopilotCalculations);
        }
    });
    
    // Initial calculations
    updateSemanticIndexCalculations();
    updateCopilotCalculations();
}

// Update cost calculations based on time period
function updateCostCalculations(period) {
    const multipliers = {
        'daily': 1,
        'monthly': 30,
        'annual': 365
    };
    
    const multiplier = multipliers[period] || 1;
    const baseCosts = [12262, 5948, 0, 0];
    
    // Update cost display
    const costRows = document.querySelectorAll('.cost-row');
    costRows.forEach((row, index) => {
        if (index < baseCosts.length) {
            const baselineCost = baseCosts[index] * multiplier;
            const updatedCost = baselineCost; // Would be calculated based on changes
            const impact = updatedCost - baselineCost;
            
            const cells = row.children;
            cells[0].textContent = `$${baselineCost.toLocaleString()}`;
            cells[1].textContent = `$${updatedCost.toLocaleString()}`;
            cells[2].textContent = `$${impact.toLocaleString()}`;
        }
    });
    
    // Update total
    const totalBaseline = baseCosts.reduce((sum, cost) => sum + cost, 0) * multiplier;
    const totalUpdated = totalBaseline; // Would be calculated
    const totalImpact = 0;
    
    const totalRow = document.querySelector('.cost-total');
    if (totalRow) {
        totalRow.children[1].textContent = `$${totalBaseline.toLocaleString()}`;
        totalRow.children[2].textContent = `$${totalUpdated.toLocaleString()}`;
        totalRow.children[3].textContent = `$${totalImpact.toLocaleString()}`;
    }
}

// Update resource calculations
function updateResourceCalculations() {
    const resourceRows = document.querySelectorAll('.table-row');
    
    resourceRows.forEach(row => {
        const baselineCell = row.querySelector('.resource-value');
        const changeSelect = row.querySelector('.change-select');
        const updatedCell = row.querySelector('.updated-value');
        
        if (baselineCell && changeSelect && updatedCell) {
            const baselineValue = parseInt(baselineCell.textContent.replace(/,/g, ''));
            const changePercent = parseInt(changeSelect.value) / 100;
            const updatedValue = Math.round(baselineValue * (1 + changePercent));
            const unit = updatedCell.textContent.split(' ')[1];
            
            updatedCell.textContent = `${updatedValue.toLocaleString()} ${unit}`;
        }
    });
    
    // Recalculate costs based on resource changes
    updateCostCalculations(document.querySelector('.tab-button.active').textContent.toLowerCase());
}

// Filter projects based on search term
function filterProjects(searchTerm) {
    projectRows.forEach(row => {
        const projectName = row.querySelector('.col-name').textContent.toLowerCase();
        const owner = row.querySelector('.owner-link').textContent.toLowerCase();
        
        if (projectName.includes(searchTerm) || owner.includes(searchTerm)) {
            row.style.display = 'grid';
        } else {
            row.style.display = 'none';
        }
    });
    
    // Update group visibility
    updateGroupVisibility();
}

// Apply all active filters
function applyFilters() {
    // This would implement complex filtering logic
    // For now, just refresh the display
    console.log('Applying filters...');
    
    // Show loading state
    const tables = document.querySelectorAll('.resource-table, .project-table');
    tables.forEach(table => table.classList.add('loading'));
    
    // Simulate API call
    setTimeout(() => {
        tables.forEach(table => table.classList.remove('loading'));
    }, 500);
}

// Update group visibility based on filtered projects
function updateGroupVisibility() {
    const groups = document.querySelectorAll('.project-group');
    
    groups.forEach(group => {
        const visibleRows = Array.from(group.querySelectorAll('.project-row'))
            .filter(row => row.style.display !== 'none');
        
        const groupTitle = group.querySelector('.group-title');
        if (groupTitle) {
            const originalText = groupTitle.textContent.split('(')[0];
            groupTitle.textContent = `${originalText}(${visibleRows.length})`;
        }
    });
}

// Toggle manual input mode
function toggleManualInput(enabled) {
    const resourceTable = document.querySelector('.resource-table');
    const changeSelects = document.querySelectorAll('.change-select');
    
    if (enabled) {
        resourceTable.classList.add('manual-mode');
        changeSelects.forEach(select => {
            select.disabled = false;
        });
    } else {
        resourceTable.classList.remove('manual-mode');
        changeSelects.forEach(select => {
            select.disabled = true;
            select.selectedIndex = 0;
        });
        updateResourceCalculations();
    }
}

// Add project functionality
function addProject() {
    const modal = createProjectModal();
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

// Create project modal (placeholder)
function createProjectModal() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        padding: 24px;
        border-radius: 8px;
        width: 500px;
        max-width: 90vw;
    `;
    
    modalContent.innerHTML = `
        <h2>Add New Project</h2>
        <p>Project creation form would go here...</p>
        <button onclick="this.closest('[style*="position: fixed"]').remove()">Close</button>
    `;
    
    modal.appendChild(modalContent);
    return modal;
}

// Export functionality
function exportData() {
    const data = {
        timestamp: new Date().toISOString(),
        resources: Array.from(document.querySelectorAll('.table-row')).map(row => ({
            metric: row.querySelector('.metric-name').textContent,
            baseline: row.querySelector('.resource-value').textContent,
            change: row.querySelector('.change-select').value,
            updated: row.querySelector('.updated-value').textContent
        })),
        projects: Array.from(document.querySelectorAll('.project-row')).map(row => ({
            name: row.querySelector('.col-name').textContent,
            status: row.querySelector('.status-badge').textContent.trim(),
            owner: row.querySelector('.owner-link').textContent,
            platform: row.querySelector('.col-platform').textContent
        }))
    };
    
    // Create and download JSON file
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Refresh functionality
function refreshData() {
    const refreshButton = document.querySelector('.btn-secondary .fa-sync').parentElement;
    const icon = refreshButton.querySelector('.fa-sync');
    
    icon.style.animation = 'spin 1s linear infinite';
    
    // Simulate API refresh
    setTimeout(() => {
        icon.style.animation = '';
        // Here you would fetch fresh data from the API
        console.log('Data refreshed');
    }, 1000);
}

// Add CSS animation for refresh icon
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .manual-mode .change-select {
        border-color: #0078d4;
        box-shadow: 0 0 0 1px #0078d4;
    }
`;
document.head.appendChild(style);

// Event delegation for dynamic buttons
document.addEventListener('click', function(e) {
    if (e.target.matches('.btn-primary') || e.target.closest('.btn-primary')) {
        const button = e.target.closest('.btn-primary') || e.target;
        const text = button.textContent.trim();
        
        if (text.includes('Add project')) {
            addProject();
        }
    }
    
    if (e.target.matches('.btn-secondary') || e.target.closest('.btn-secondary')) {
        const button = e.target.closest('.btn-secondary') || e.target;
        const text = button.textContent.trim();
        
        if (text.includes('Export')) {
            exportData();
        } else if (text.includes('Refresh')) {
            refreshData();
        }
    }
});

// Tooltip functionality
document.addEventListener('mouseenter', function(e) {
    if (e.target.matches('.tooltip-icon')) {
        // Create and show tooltip
        const tooltip = document.createElement('div');
        tooltip.style.cssText = `
            position: absolute;
            background: #323130;
            color: white;
            padding: 8px 12px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 1000;
            white-space: nowrap;
            pointer-events: none;
        `;
        tooltip.textContent = 'Additional information about this metric';
        
        document.body.appendChild(tooltip);
        
        const rect = e.target.getBoundingClientRect();
        tooltip.style.left = rect.right + 8 + 'px';
        tooltip.style.top = rect.top + 'px';
        
        e.target.tooltip = tooltip;
    }
}, true);

document.addEventListener('mouseleave', function(e) {
    if (e.target.matches('.tooltip-icon') && e.target.tooltip) {
        e.target.tooltip.remove();
        delete e.target.tooltip;
    }
}, true);
