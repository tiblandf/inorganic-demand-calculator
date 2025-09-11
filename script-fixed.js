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

// User count mapping based on environment, scenario, and scope
const userCountMapping = {
    'production': {
        'email-search': { global: 50000, forest: 12500 },
        'document-retrieval': { global: 35000, forest: 8750 },
        'code-search': { global: 15000, forest: 3750 },
        'chat-history': { global: 25000, forest: 6250 },
        'knowledge-base': { global: 40000, forest: 10000 }
    },
    'staging': {
        'email-search': { global: 5000, forest: 1250 },
        'document-retrieval': { global: 3500, forest: 875 },
        'code-search': { global: 1500, forest: 375 },
        'chat-history': { global: 2500, forest: 625 },
        'knowledge-base': { global: 4000, forest: 1000 }
    },
    'development': {
        'email-search': { global: 500, forest: 125 },
        'document-retrieval': { global: 350, forest: 88 },
        'code-search': { global: 150, forest: 38 },
        'chat-history': { global: 250, forest: 63 },
        'knowledge-base': { global: 400, forest: 100 }
    },
    'test': {
        'email-search': { global: 100, forest: 25 },
        'document-retrieval': { global: 75, forest: 19 },
        'code-search': { global: 50, forest: 13 },
        'chat-history': { global: 80, forest: 20 },
        'knowledge-base': { global: 120, forest: 30 }
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Starting initialization');
    
    // Initialize navigation
    const navLinks = document.querySelectorAll('.nav-link');
    console.log('Nav links found:', navLinks.length);
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const scenario = this.dataset.scenario;
            console.log('Nav link clicked:', scenario);
            switchScenario(scenario);
        });
    });
    
    // Load default scenario
    switchScenario('semantic-index');
    
    // Initialize form inputs and calculations
    initializeFormInputs();
    
    // Initialize forest multi-select handler
    initializeForestMultiSelect();
    
    // Initialize Copilot forest multi-select handler
    initializeCopilotForestMultiSelect();
});

// Switch between scenarios
function switchScenario(scenarioKey) {
    console.log('Switching to scenario:', scenarioKey);
    
    // Update navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    const targetNavLink = document.querySelector(`[data-scenario="${scenarioKey}"]`);
    if (targetNavLink) {
        targetNavLink.classList.add('active');
    }
    
    // Hide all scenario contents
    const scenarioContents = document.querySelectorAll('.scenario-content');
    scenarioContents.forEach(content => {
        content.classList.remove('active');
    });
    
    // Show selected scenario content
    const targetContent = document.getElementById(scenarios[scenarioKey].contentId);
    if (targetContent) {
        targetContent.classList.add('active');
        console.log('Activated scenario:', scenarioKey);
    } else {
        console.log('Could not find content for scenario:', scenarioKey);
    }
    
    // Update URL hash
    window.location.hash = scenarioKey;
}

// Form input functionality
function initializeFormInputs() {
    // Semantic Index form listeners
    const semanticInputs = [
        'environment', 'scenario', 'embedding-model', 
        'new-embedding-model', 'current-chunks', 'new-chunks', 'buffer-rate',
        'semantic-forest'
    ];
    
    semanticInputs.forEach(id => {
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
        'copilot-estimated-usage', 'copilot-license-type', 'copilot-index-size-per-user'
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
    
    // Initialize scope radio button handlers
    initializeScopeHandlers();
}

// Initialize scope radio button handlers
function initializeScopeHandlers() {
    // Semantic Index scope handler
    const semanticScopeRadios = document.querySelectorAll('input[name="semantic-scope"]');
    const semanticForestGroup = document.getElementById('semantic-forest-group');
    const semanticGlobalIndexSize = document.getElementById('semantic-global-index-size');
    const semanticForestIndexTable = document.getElementById('semantic-forest-index-table');
    const semanticGlobalUserCount = document.getElementById('semantic-global-user-count');
    const semanticForestUserTable = document.getElementById('semantic-forest-user-table');
    const semanticGlobalInorganicDemand = document.getElementById('semantic-global-inorganic-demand');
    const semanticForestInorganicTable = document.getElementById('semantic-forest-inorganic-table');
    
    semanticScopeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'forest') {
                // Show forest-specific elements
                semanticForestGroup.style.display = 'block';
                semanticGlobalIndexSize.style.display = 'none';
                semanticForestIndexTable.style.display = 'block';
                semanticGlobalUserCount.style.display = 'none';
                semanticForestUserTable.style.display = 'block';
                semanticGlobalInorganicDemand.style.display = 'none';
                semanticForestInorganicTable.style.display = 'block';
                // Initialize the tables with current selection
                updateForestIndexTable();
                updateForestUserTable();
                updateForestInorganicTable();
            } else {
                // Show global elements
                semanticForestGroup.style.display = 'none';
                semanticGlobalIndexSize.style.display = 'block';
                semanticForestIndexTable.style.display = 'none';
                semanticGlobalUserCount.style.display = 'block';
                semanticForestUserTable.style.display = 'none';
                semanticGlobalInorganicDemand.style.display = 'block';
                semanticForestInorganicTable.style.display = 'none';
            }
            // Recalculate user count and update calculations
            updateSemanticIndexCalculations();
        });
    });
    
    // Copilot scope handler
    const copilotScopeRadios = document.querySelectorAll('input[name="copilot-scope"]');
    const copilotForestGroup = document.getElementById('copilot-forest-group');
    const copilotGlobalUserCount = document.getElementById('copilot-global-user-count');
    const copilotForestUserTable = document.getElementById('copilot-forest-user-table');
    const copilotGlobalIndexSize = document.getElementById('copilot-global-index-size');
    const copilotForestIndexTable = document.getElementById('copilot-forest-index-table');
    const copilotGlobalEstimatedSize = document.getElementById('copilot-global-estimated-size');
    const copilotForestEstimatedSizeTable = document.getElementById('copilot-forest-estimated-size-table');
    const copilotGlobalUpperBoundDemand = document.getElementById('copilot-global-upper-bound-demand');
    const copilotForestUpperBoundTable = document.getElementById('copilot-forest-upper-bound-table');
    const copilotGlobalEstimatedDemand = document.getElementById('copilot-global-estimated-demand');
    const copilotForestEstimatedTable = document.getElementById('copilot-forest-estimated-table');
    
    copilotScopeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'forest') {
                // Show forest-specific elements
                copilotForestGroup.style.display = 'block';
                copilotGlobalUserCount.style.display = 'none';
                copilotForestUserTable.style.display = 'block';
                copilotGlobalIndexSize.style.display = 'none';
                copilotForestIndexTable.style.display = 'block';
                if (copilotGlobalEstimatedSize) copilotGlobalEstimatedSize.style.display = 'none';
                if (copilotForestEstimatedSizeTable) copilotForestEstimatedSizeTable.style.display = 'block';
                if (copilotGlobalUpperBoundDemand) copilotGlobalUpperBoundDemand.style.display = 'none';
                if (copilotForestUpperBoundTable) copilotForestUpperBoundTable.style.display = 'block';
                if (copilotGlobalEstimatedDemand) copilotGlobalEstimatedDemand.style.display = 'none';
                if (copilotForestEstimatedTable) copilotForestEstimatedTable.style.display = 'block';
                // Initialize the tables with current selection
                updateCopilotForestTables();
            } else {
                // Show global elements
                copilotForestGroup.style.display = 'none';
                copilotGlobalUserCount.style.display = 'block';
                copilotForestUserTable.style.display = 'none';
                copilotGlobalIndexSize.style.display = 'block';
                copilotForestIndexTable.style.display = 'none';
                if (copilotGlobalEstimatedSize) copilotGlobalEstimatedSize.style.display = 'block';
                if (copilotForestEstimatedSizeTable) copilotForestEstimatedSizeTable.style.display = 'none';
                if (copilotGlobalUpperBoundDemand) copilotGlobalUpperBoundDemand.style.display = 'block';
                if (copilotForestUpperBoundTable) copilotForestUpperBoundTable.style.display = 'none';
                if (copilotGlobalEstimatedDemand) copilotGlobalEstimatedDemand.style.display = 'block';
                if (copilotForestEstimatedTable) copilotForestEstimatedTable.style.display = 'none';
            }
            // Recalculate user count and update calculations
            updateCopilotCalculations();
        });
    });
}

// Initialize forest multi-select functionality
function initializeForestMultiSelect() {
    const forestSelect = document.getElementById('semantic-forest');
    
    if (forestSelect) {
        forestSelect.addEventListener('change', function() {
            const selectedOptions = Array.from(this.selectedOptions);
            const allOption = this.querySelector('option[value="all"]');
            
            // If "All" was just selected
            if (selectedOptions.some(option => option.value === 'all')) {
                // If "All" is selected, select all other options too
                if (allOption.selected) {
                    Array.from(this.options).forEach(option => {
                        if (option.value !== 'all') {
                            option.selected = true;
                        }
                    });
                }
            } else {
                // If any individual option is deselected, deselect "All"
                if (allOption) {
                    allOption.selected = false;
                }
                
                // If all individual options are selected, select "All"
                const individualOptions = Array.from(this.options).filter(option => option.value !== 'all');
                const allIndividualSelected = individualOptions.every(option => option.selected);
                if (allIndividualSelected && individualOptions.length > 0) {
                    allOption.selected = true;
                }
            }
            
            // Update the forest tables based on selection
            updateForestIndexTable();
            updateForestUserTable();
            updateForestInorganicTable();
            
            // Recalculate user count and update calculations
            updateSemanticIndexCalculations();
        });
    }
}

// Initialize Copilot forest multi-select functionality
function initializeCopilotForestMultiSelect() {
    const forestSelect = document.getElementById('copilot-forest');
    
    if (forestSelect) {
        forestSelect.addEventListener('change', function() {
            const selectedOptions = Array.from(this.selectedOptions);
            const allOption = this.querySelector('option[value="all"]');
            
            // If "All" was just selected
            if (selectedOptions.some(option => option.value === 'all')) {
                // If "All" is selected, select all other options too
                if (allOption.selected) {
                    Array.from(this.options).forEach(option => {
                        if (option.value !== 'all') {
                            option.selected = true;
                        }
                    });
                }
            } else {
                // If any individual option is deselected, deselect "All"
                if (allOption) {
                    allOption.selected = false;
                }
                
                // If all individual options are selected, select "All"
                const individualOptions = Array.from(this.options).filter(option => option.value !== 'all');
                const allIndividualSelected = individualOptions.every(option => option.selected);
                if (allIndividualSelected && individualOptions.length > 0) {
                    allOption.selected = true;
                }
            }
            
            // Update the forest tables based on selection
            updateCopilotForestTables();
            
            // Recalculate user count and update calculations
            updateCopilotCalculations();
        });
    }
}

// Update Copilot forest user table based on selected forests
function updateCopilotForestUserTable() {
    const selectedForests = Array.from(document.querySelectorAll('#copilot-forest option:checked')).map(option => option.value);
    
    const tableBody = document.getElementById('copilot-forest-user-table-body');
    tableBody.innerHTML = '';
    
    if (selectedForests.length === 0 || (selectedForests.length === 1 && selectedForests[0] === 'all')) {
        // Show placeholder when no specific forests are selected
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to enter user count data
            </td>
        `;
        tableBody.appendChild(row);
        
        // Clear totals
        document.getElementById('copilot-forest-user-total-users').textContent = '0';
        return;
    }
    
    selectedForests.forEach(forest => {
        if (forest !== 'all') {
            const defaultUserCount = getUserCountForForest(forest);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${forest}</td>
                <td>
                    <input type="number" 
                           class="form-input copilot-forest-user-input" 
                           data-forest="${forest}"
                           value="${defaultUserCount}" 
                           min="0" 
                           placeholder="Enter user count"
                           style="width: 120px; margin: 0;">
                </td>
            `;
            tableBody.appendChild(row);
        }
    });
    
    // Add event listeners to all user input fields
    addCopilotForestUserInputListeners();
    
    // Calculate initial total
    updateCopilotForestUserTotal();
}

// Add event listeners to Copilot forest user input fields
function addCopilotForestUserInputListeners() {
    const userInputs = document.querySelectorAll('.copilot-forest-user-input');
    userInputs.forEach(input => {
        input.addEventListener('input', function() {
            updateCopilotForestUserTotal();
            // Also update other forest tables when user counts change
            updateCopilotForestIndexTable();
            updateCopilotForestUpperBoundTable();
            updateCopilotForestEstimatedTable();
        });
    });
}

// Update the total user count for Copilot forest table
function updateCopilotForestUserTotal() {
    const userInputs = document.querySelectorAll('.copilot-forest-user-input');
    let totalUsers = 0;
    
    userInputs.forEach(input => {
        const userCount = parseInt(input.value) || 0;
        totalUsers += userCount;
    });
    
    document.getElementById('copilot-forest-user-total-users').textContent = totalUsers.toLocaleString();
}

// Helper function to get user count for a forest from input fields (for Copilot)
function getCopilotUserCountForForest(forest) {
    const input = document.querySelector(`.copilot-forest-user-input[data-forest="${forest}"]`);
    return parseInt(input?.value) || 0;
}

// Update Copilot forest SSD usage index table based on selected forests
function updateCopilotForestIndexTable() {
    const selectedForests = Array.from(document.querySelectorAll('#copilot-forest option:checked')).map(option => option.value);
    
    const tableBody = document.getElementById('copilot-forest-index-table-body');
    tableBody.innerHTML = '';
    
    if (selectedForests.length === 0 || (selectedForests.length === 1 && selectedForests[0] === 'all')) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view SSD usage data
            </td>
        `;
        tableBody.appendChild(row);
        return;
    }
    
    // Get Ring and License Type to calculate base SSD usage per user
    const ring = document.getElementById('copilot-new-embedding-model')?.value || '';
    const licenseType = document.getElementById('copilot-license-type')?.value || '';
    
    selectedForests.forEach(forest => {
        if (forest !== 'all') {
            // Calculate SSD usage per user based on Ring and License Type
            let ssdUsagePerUser = 2.5; // Base value in GB
            
            // Apply Ring multiplier
            if (ring === 'ring-0') ssdUsagePerUser *= 1.0;
            else if (ring === 'ring-1') ssdUsagePerUser *= 1.1;
            else if (ring === 'ring-2') ssdUsagePerUser *= 1.2;
            else if (ring === 'ring-3') ssdUsagePerUser *= 1.3;
            else if (ring === 'ring-fast') ssdUsagePerUser *= 0.9;
            
            // Apply License Type multiplier
            if (licenseType === 'enterprise') ssdUsagePerUser *= 1.2;
            else if (licenseType === 'business') ssdUsagePerUser *= 1.0;
            else if (licenseType === 'individual') ssdUsagePerUser *= 0.8;
            else if (licenseType === 'academic') ssdUsagePerUser *= 0.7;
            else if (licenseType === 'nonprofit') ssdUsagePerUser *= 0.6;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${forest}</td>
                <td>${ssdUsagePerUser.toFixed(2)} GB</td>
            `;
            tableBody.appendChild(row);
        }
    });
}

// Update Copilot forest estimated SSD usage table based on selected forests
function updateCopilotForestEstimatedSizeTable() {
    const selectedForests = Array.from(document.querySelectorAll('#copilot-forest option:checked')).map(option => option.value);
    
    const tableBody = document.getElementById('copilot-forest-estimated-size-table-body');
    tableBody.innerHTML = '';
    
    if (selectedForests.length === 0 || (selectedForests.length === 1 && selectedForests[0] === 'all')) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view estimated SSD usage data
            </td>
        `;
        tableBody.appendChild(row);
        return;
    }
    
    // Get Ring and License Type to calculate base SSD usage per user
    const ring = document.getElementById('copilot-new-embedding-model')?.value || '';
    const licenseType = document.getElementById('copilot-license-type')?.value || '';
    
    selectedForests.forEach(forest => {
        if (forest !== 'all') {
            // Calculate Estimated SSD usage per user (typically lower than Upper Bound)
            let estimatedSsdUsagePerUser = 1.8; // Base value in GB (lower than Upper Bound)
            
            // Apply Ring multiplier
            if (ring === 'ring-0') estimatedSsdUsagePerUser *= 1.0;
            else if (ring === 'ring-1') estimatedSsdUsagePerUser *= 1.1;
            else if (ring === 'ring-2') estimatedSsdUsagePerUser *= 1.2;
            else if (ring === 'ring-3') estimatedSsdUsagePerUser *= 1.3;
            else if (ring === 'ring-fast') estimatedSsdUsagePerUser *= 0.9;
            
            // Apply License Type multiplier
            if (licenseType === 'enterprise') estimatedSsdUsagePerUser *= 1.2;
            else if (licenseType === 'business') estimatedSsdUsagePerUser *= 1.0;
            else if (licenseType === 'individual') estimatedSsdUsagePerUser *= 0.8;
            else if (licenseType === 'academic') estimatedSsdUsagePerUser *= 0.7;
            else if (licenseType === 'nonprofit') estimatedSsdUsagePerUser *= 0.6;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${forest}</td>
                <td>${estimatedSsdUsagePerUser.toFixed(2)} GB</td>
            `;
            tableBody.appendChild(row);
        }
    });
}

// Update Copilot forest upper bound inorganic demand table
function updateCopilotForestUpperBoundTable() {
    const selectedForests = Array.from(document.querySelectorAll('#copilot-forest option:checked')).map(option => option.value);
    
    const tableBody = document.getElementById('copilot-forest-upper-bound-table-body');
    tableBody.innerHTML = '';
    
    if (selectedForests.length === 0 || (selectedForests.length === 1 && selectedForests[0] === 'all')) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view upper bound demand data
            </td>
        `;
        tableBody.appendChild(row);
        
        // Clear total
        const totalField = document.getElementById('copilot-forest-total-upper-bound-demand');
        if (totalField) {
            totalField.value = '0.00 GB';
        }
        return;
    }
    
    // Get calculation parameters
    const storageOptRatio = parseFloat(document.getElementById('copilot-current-chunks')?.value || 0.4);
    const bufferRate = parseFloat(document.getElementById('copilot-buffer-rate')?.value || 1.2);
    
    // Get Ring and License Type to calculate Upper Bound SSD Usage Per User
    const ring = document.getElementById('copilot-new-embedding-model')?.value || '';
    const licenseType = document.getElementById('copilot-license-type')?.value || '';
    
    let upperBoundSsdUsagePerUser = 2.5; // Base value in GB
    
    // Apply Ring multiplier
    if (ring === 'ring-0') upperBoundSsdUsagePerUser *= 1.0;
    else if (ring === 'ring-1') upperBoundSsdUsagePerUser *= 1.1;
    else if (ring === 'ring-2') upperBoundSsdUsagePerUser *= 1.2;
    else if (ring === 'ring-3') upperBoundSsdUsagePerUser *= 1.3;
    else if (ring === 'ring-fast') upperBoundSsdUsagePerUser *= 0.9;
    
    // Apply License Type multiplier
    if (licenseType === 'enterprise') upperBoundSsdUsagePerUser *= 1.2;
    else if (licenseType === 'business') upperBoundSsdUsagePerUser *= 1.0;
    else if (licenseType === 'individual') upperBoundSsdUsagePerUser *= 0.8;
    else if (licenseType === 'academic') upperBoundSsdUsagePerUser *= 0.7;
    else if (licenseType === 'nonprofit') upperBoundSsdUsagePerUser *= 0.6;
    
    let totalInorganicDemand = 0;
    
    selectedForests.forEach(forest => {
        if (forest !== 'all') {
            const userCount = getCopilotUserCountForForest(forest);
            
            // Calculate inorganic demand: Users × Upper Bound SSD Usage Per User × Storage Optimization Ratio × Buffer Rate
            const inorganicDemandGB = userCount * upperBoundSsdUsagePerUser * storageOptRatio * bufferRate;
            totalInorganicDemand += inorganicDemandGB;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${forest}</td>
                <td>${inorganicDemandGB.toFixed(2)} GB</td>
            `;
            tableBody.appendChild(row);
        }
    });
    
    // Update total
    const totalField = document.getElementById('copilot-forest-total-upper-bound-demand');
    if (totalField) {
        totalField.value = `${totalInorganicDemand.toFixed(2)} GB`;
    }
}

// Update Copilot forest estimated inorganic demand table
function updateCopilotForestEstimatedTable() {
    const selectedForests = Array.from(document.querySelectorAll('#copilot-forest option:checked')).map(option => option.value);
    
    const tableBody = document.getElementById('copilot-forest-estimated-table-body');
    tableBody.innerHTML = '';
    
    if (selectedForests.length === 0 || (selectedForests.length === 1 && selectedForests[0] === 'all')) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view estimated demand data
            </td>
        `;
        tableBody.appendChild(row);
        
        // Clear total
        const totalField = document.getElementById('copilot-forest-total-estimated-demand');
        if (totalField) {
            totalField.value = '0.00 GB';
        }
        return;
    }
    
    // Get calculation parameters
    const storageOptRatio = parseFloat(document.getElementById('copilot-current-chunks')?.value || 0.4);
    const bufferRate = parseFloat(document.getElementById('copilot-buffer-rate')?.value || 1.2);
    
    // Get Ring and License Type to calculate Estimated SSD Usage Per User
    const ring = document.getElementById('copilot-new-embedding-model')?.value || '';
    const licenseType = document.getElementById('copilot-license-type')?.value || '';
    
    let estimatedSsdUsagePerUser = 1.8; // Base value in GB
    
    // Apply Ring multiplier
    if (ring === 'ring-0') estimatedSsdUsagePerUser *= 1.0;
    else if (ring === 'ring-1') estimatedSsdUsagePerUser *= 1.1;
    else if (ring === 'ring-2') estimatedSsdUsagePerUser *= 1.2;
    else if (ring === 'ring-3') estimatedSsdUsagePerUser *= 1.3;
    else if (ring === 'ring-fast') estimatedSsdUsagePerUser *= 0.9;
    
    // Apply License Type multiplier
    if (licenseType === 'enterprise') estimatedSsdUsagePerUser *= 1.2;
    else if (licenseType === 'business') estimatedSsdUsagePerUser *= 1.0;
    else if (licenseType === 'individual') estimatedSsdUsagePerUser *= 0.8;
    else if (licenseType === 'academic') estimatedSsdUsagePerUser *= 0.7;
    else if (licenseType === 'nonprofit') estimatedSsdUsagePerUser *= 0.6;
    
    let totalInorganicDemand = 0;
    
    selectedForests.forEach(forest => {
        if (forest !== 'all') {
            const userCount = getCopilotUserCountForForest(forest);
            
            // Calculate inorganic demand: Users × Estimated SSD Usage Per User × Storage Optimization Ratio × Buffer Rate
            const inorganicDemandGB = userCount * estimatedSsdUsagePerUser * storageOptRatio * bufferRate;
            totalInorganicDemand += inorganicDemandGB;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${forest}</td>
                <td>${inorganicDemandGB.toFixed(2)} GB</td>
            `;
            tableBody.appendChild(row);
        }
    });
    
    // Update total
    const totalField = document.getElementById('copilot-forest-total-estimated-demand');
    if (totalField) {
        totalField.value = `${totalInorganicDemand.toFixed(2)} GB`;
    }
}

// Update the forest index table based on selected forests
function updateForestIndexTable() {
    const forestSelect = document.getElementById('semantic-forest');
    const tableBody = document.getElementById('forest-index-table-body');
    
    if (!forestSelect || !tableBody) return;
    
    const selectedOptions = Array.from(forestSelect.selectedOptions);
    const isAllSelected = selectedOptions.some(option => option.value === 'all');
    
    // Forest data mapping - 1:1 mapping with dropdown options
    const forestData = {
        'forest-na-east': { name: 'Forest NA-East', size: '80.5 MB' },
        'forest-na-west': { name: 'Forest NA-West', size: '90.5 MB' },
        'forest-eu-central': { name: 'Forest EU-Central', size: '81.6 MB' },
        'forest-ap-southeast': { name: 'Forest AP-Southeast', size: '91.0 MB' },
        'forest-dev': { name: 'Forest Dev', size: '69.1 MB' }
    };
    
    // Clear existing table content
    tableBody.innerHTML = '';
    
    let rowsToShow = [];
    
    if (isAllSelected) {
        // Show all forests (5 rows total, matching dropdown options exactly)
        Object.entries(forestData).forEach(([key, forest]) => {
            rowsToShow.push(forest);
        });
    } else {
        // Show only selected forests
        selectedOptions.forEach(option => {
            if (option.value !== 'all' && forestData[option.value]) {
                rowsToShow.push(forestData[option.value]);
            }
        });
    }
    
    // Populate table with selected forest data
    rowsToShow.forEach(forest => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${forest.name}</td>
            <td>${forest.size}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // If no forests selected, show a message
    if (rowsToShow.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view index size data
            </td>
        `;
        tableBody.appendChild(row);
    }
}

// Update the forest user table based on selected forests
function updateForestUserTable() {
    const forestSelect = document.getElementById('semantic-forest');
    const tableBody = document.getElementById('forest-user-table-body');
    
    if (!forestSelect || !tableBody) return;
    
    const selectedOptions = Array.from(forestSelect.selectedOptions);
    const isAllSelected = selectedOptions.some(option => option.value === 'all');
    
    // Get base user count for calculation
    const environment = document.getElementById('environment')?.value;
    const scenario = document.getElementById('scenario')?.value;
    let baseUserCount = 1000; // default fallback
    
    if (environment && scenario && userCountMapping[environment] && userCountMapping[environment][scenario]) {
        baseUserCount = userCountMapping[environment][scenario]['forest'];
    }
    
    // Forest user data mapping - 1:1 mapping with dropdown options
    const forestUserData = {
        'forest-na-east': { name: 'Forest NA-East', users: Math.round(baseUserCount * 0.25) },
        'forest-na-west': { name: 'Forest NA-West', users: Math.round(baseUserCount * 0.25) },
        'forest-eu-central': { name: 'Forest EU-Central', users: Math.round(baseUserCount * 0.25) },
        'forest-ap-southeast': { name: 'Forest AP-Southeast', users: Math.round(baseUserCount * 0.25) },
        'forest-dev': { name: 'Forest Dev', users: Math.round(baseUserCount * 0.10) }
    };
    
    // Clear existing table content
    tableBody.innerHTML = '';
    
    let rowsToShow = [];
    
    if (isAllSelected) {
        // Show all forests (5 rows total, matching dropdown options exactly)
        Object.entries(forestUserData).forEach(([key, forest]) => {
            rowsToShow.push(forest);
        });
    } else {
        // Show only selected forests
        selectedOptions.forEach(option => {
            if (option.value !== 'all' && forestUserData[option.value]) {
                rowsToShow.push(forestUserData[option.value]);
            }
        });
    }
    
    // Populate table with selected forest user data
    rowsToShow.forEach(forest => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${forest.name}</td>
            <td>${forest.users.toLocaleString()}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // If no forests selected, show a message
    if (rowsToShow.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view user distribution data
            </td>
        `;
        tableBody.appendChild(row);
    }
}

// Update the forest inorganic demand table based on selected forests
function updateForestInorganicTable() {
    const forestSelect = document.getElementById('semantic-forest');
    const tableBody = document.getElementById('forest-inorganic-table-body');
    
    if (!forestSelect || !tableBody) return;
    
    const selectedOptions = Array.from(forestSelect.selectedOptions);
    const isAllSelected = selectedOptions.some(option => option.value === 'all');
    
    // Get calculation inputs
    const embeddingRatio = parseFloat(document.getElementById('embedding-ratio')?.value || 0.75);
    const chunkingRatio = parseFloat(document.getElementById('chunking-ratio')?.value || 1.50);
    const bufferRate = parseFloat(document.getElementById('buffer-rate')?.value || 1.2);
    
    // Get base user count for calculation
    const environment = document.getElementById('environment')?.value;
    const scenario = document.getElementById('scenario')?.value;
    let baseUserCount = 1000; // default fallback
    
    if (environment && scenario && userCountMapping[environment] && userCountMapping[environment][scenario]) {
        baseUserCount = userCountMapping[environment][scenario]['forest'];
    }
    
    // Forest index size data (should match the updateForestIndexTable data)
    const forestIndexData = {
        'forest-na-east': { name: 'Forest NA-East', sizeMB: 80.5 },
        'forest-na-west': { name: 'Forest NA-West', sizeMB: 90.5 },
        'forest-eu-central': { name: 'Forest EU-Central', sizeMB: 81.6 },
        'forest-ap-southeast': { name: 'Forest AP-Southeast', sizeMB: 91.0 },
        'forest-dev': { name: 'Forest Dev', sizeMB: 69.1 }
    };
    
    // Forest user data (should match the updateForestUserTable data)
    const forestUserData = {
        'forest-na-east': { name: 'Forest NA-East', users: Math.round(baseUserCount * 0.25) },
        'forest-na-west': { name: 'Forest NA-West', users: Math.round(baseUserCount * 0.25) },
        'forest-eu-central': { name: 'Forest EU-Central', users: Math.round(baseUserCount * 0.25) },
        'forest-ap-southeast': { name: 'Forest AP-Southeast', users: Math.round(baseUserCount * 0.25) },
        'forest-dev': { name: 'Forest Dev', users: Math.round(baseUserCount * 0.10) }
    };
    
    // Clear existing table content
    tableBody.innerHTML = '';
    
    let forestsToShow = [];
    
    if (isAllSelected) {
        // Show all forests (5 rows total, matching dropdown options exactly)
        Object.keys(forestIndexData).forEach(forestKey => {
            forestsToShow.push(forestKey);
        });
    } else {
        // Show only selected forests
        selectedOptions.forEach(option => {
            if (option.value !== 'all' && forestIndexData[option.value] && forestUserData[option.value]) {
                forestsToShow.push(option.value);
            }
        });
    }
    
    // Populate table with calculated inorganic demand for each forest and calculate total
    let totalInorganicDemandGB = 0;
    
    forestsToShow.forEach(forestKey => {
        const forestIndex = forestIndexData[forestKey];
        const forestUsers = forestUserData[forestKey];
        
        // Calculate: Forest Users × Forest Index Size Per User × Embedding Ratio × Chunking Ratio × Buffer Rate
        const indexSizeGB = forestIndex.sizeMB / 1024; // Convert MB to GB
        const inorganicDemandGB = forestUsers.users * indexSizeGB * embeddingRatio * chunkingRatio * bufferRate;
        
        // Add to total
        totalInorganicDemandGB += inorganicDemandGB;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${forestIndex.name}</td>
            <td>${inorganicDemandGB.toFixed(2)} GB</td>
        `;
        tableBody.appendChild(row);
    });
    
    // Update the forest total summary field
    const forestTotalField = document.getElementById('forest-total-inorganic-demand');
    if (forestTotalField) {
        forestTotalField.value = `${totalInorganicDemandGB.toFixed(2)} GB`;
    }
    
    // If no forests selected, show a message and reset total to 0
    if (forestsToShow.length === 0) {
        if (forestTotalField) {
            forestTotalField.value = "0.00 GB";
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="2" style="text-align: center; color: #605e5c; font-style: italic;">
                Please select one or more forests to view inorganic demand data
            </td>
        `;
        tableBody.appendChild(row);
    }
}

// Update all Copilot forest tables based on selected forests
function updateCopilotForestTables() {
    updateCopilotForestUserTable();
    updateCopilotForestIndexTable();
    updateCopilotForestEstimatedSizeTable();
    updateCopilotForestUpperBoundTable();
    updateCopilotForestEstimatedTable();
}

// Calculate user count based on scenario scope selections
function calculateUserCount() {
    const environment = document.getElementById('environment')?.value;
    const scenario = document.getElementById('scenario')?.value;
    const scopeRadios = document.querySelectorAll('input[name="semantic-scope"]');
    let scope = 'global'; // default
    
    // Get selected scope
    scopeRadios.forEach(radio => {
        if (radio.checked) {
            scope = radio.value;
        }
    });
    
    // Calculate user count based on mappings
    let userCount = 1000; // default fallback
    
    if (environment && scenario && userCountMapping[environment] && userCountMapping[environment][scenario]) {
        userCount = userCountMapping[environment][scenario][scope];
        
        // If forest scope is selected, adjust based on selected forests
        if (scope === 'forest') {
            const forestSelect = document.getElementById('semantic-forest');
            if (forestSelect) {
                const selectedOptions = Array.from(forestSelect.selectedOptions);
                const isAllSelected = selectedOptions.some(option => option.value === 'all');
                
                if (!isAllSelected && selectedOptions.length > 0) {
                    // Calculate proportional user count based on selected forests
                    const totalForests = 5; // Total number of forest regions
                    const selectedForestCount = selectedOptions.length;
                    userCount = Math.round((userCount * selectedForestCount) / totalForests);
                }
            }
        }
    }
    
    // Update the user count field
    const userCountField = document.getElementById('user-count');
    if (userCountField) {
        userCountField.value = userCount.toLocaleString();
    }
    
    // If forest scope is selected, also update the forest user table
    const currentScopeRadios = document.querySelectorAll('input[name="semantic-scope"]');
    let isForestScope = false;
    currentScopeRadios.forEach(radio => {
        if (radio.checked && radio.value === 'forest') {
            isForestScope = true;
        }
    });
    
    if (isForestScope) {
        updateForestUserTable();
        updateForestInorganicTable();
    }
    
    return userCount;
}

// Semantic index calculations
function updateSemanticIndexCalculations() {
    // First calculate the user count based on selections
    const users = calculateUserCount();
    const bufferRate = parseFloat(document.getElementById('buffer-rate')?.value || 1.2);
    const embeddingRatio = parseFloat(document.getElementById('embedding-ratio')?.value || 0.75);
    const chunkingRatio = parseFloat(document.getElementById('chunking-ratio')?.value || 1.50);
    
    // Get the index size per user (assuming global average of 85 MB)
    const indexSizePerUserMB = 85; // Default average
    const indexSizePerUserGB = indexSizePerUserMB / 1024; // Convert MB to GB
    
    // Calculate: Users × Index Size Per User × Embedding Ratio × Chunking Ratio × Buffer Rate
    const inorganicDemandGB = users * indexSizePerUserGB * embeddingRatio * chunkingRatio * bufferRate;
    
    // Update display fields
    const inorganicDemandField = document.getElementById('inorganic-demand');
    if (inorganicDemandField) {
        inorganicDemandField.value = `${inorganicDemandGB.toFixed(2)} GB`;
    }
}

// Copilot expansion calculations  
function updateCopilotCalculations() {
    updateCopilotResults();
    
    // Check if forest scope is selected and update forest tables
    const forestScopeRadio = document.querySelector('input[name="copilot-scope"][value="forest"]');
    if (forestScopeRadio && forestScopeRadio.checked) {
        // Update forest tables since user counts or other inputs may have changed
        updateCopilotForestTables();
    }
}

function updateCopilotResults() {
    // Get input values
    const users = parseInt(document.getElementById('copilot-user-count')?.value || 100);
    const currentChunks = parseFloat(document.getElementById('copilot-current-chunks')?.value || 0.65);
    const newChunks = parseFloat(document.getElementById('copilot-new-chunks')?.value || 0.85);
    const bufferRate = parseFloat(document.getElementById('copilot-buffer-rate')?.value || 3);
    
    // Calculate Upper Bound SSD Usage Per User based on Ring and License Type
    const ring = document.getElementById('copilot-new-embedding-model')?.value || '';
    const licenseType = document.getElementById('copilot-license-type')?.value || '';
    
    let ssdUsagePerUser = 2.5; // Base value in GB
    
    // Apply Ring multiplier
    if (ring === 'ring-0') ssdUsagePerUser *= 1.0;
    else if (ring === 'ring-1') ssdUsagePerUser *= 1.1;
    else if (ring === 'ring-2') ssdUsagePerUser *= 1.2;
    else if (ring === 'ring-3') ssdUsagePerUser *= 1.3;
    else if (ring === 'ring-fast') ssdUsagePerUser *= 0.9;
    
    // Apply License Type multiplier
    if (licenseType === 'enterprise') ssdUsagePerUser *= 1.2;
    else if (licenseType === 'business') ssdUsagePerUser *= 1.0;
    else if (licenseType === 'individual') ssdUsagePerUser *= 0.8;
    else if (licenseType === 'academic') ssdUsagePerUser *= 0.7;
    else if (licenseType === 'nonprofit') ssdUsagePerUser *= 0.6;
    
    // Update the Upper Bound SSD Usage Per User field
    const ssdUsageField = document.getElementById('copilot-index-size-per-user');
    if (ssdUsageField) {
        ssdUsageField.value = `${ssdUsagePerUser.toFixed(2)} GB`;
    }
    
    // Calculate Estimated SSD Usage Per User (typically lower than Upper Bound)
    let estimatedSsdUsagePerUserValue = 1.8; // Base value in GB (lower than Upper Bound)
    
    // Apply Ring multiplier
    if (ring === 'ring-0') estimatedSsdUsagePerUserValue *= 1.0;
    else if (ring === 'ring-1') estimatedSsdUsagePerUserValue *= 1.1;
    else if (ring === 'ring-2') estimatedSsdUsagePerUserValue *= 1.2;
    else if (ring === 'ring-3') estimatedSsdUsagePerUserValue *= 1.3;
    else if (ring === 'ring-fast') estimatedSsdUsagePerUserValue *= 0.9;
    
    // Apply License Type multiplier
    if (licenseType === 'enterprise') estimatedSsdUsagePerUserValue *= 1.2;
    else if (licenseType === 'business') estimatedSsdUsagePerUserValue *= 1.0;
    else if (licenseType === 'individual') estimatedSsdUsagePerUserValue *= 0.8;
    else if (licenseType === 'academic') estimatedSsdUsagePerUserValue *= 0.7;
    else if (licenseType === 'nonprofit') estimatedSsdUsagePerUserValue *= 0.6;
    
    // Update the Estimated SSD Usage Per User field
    const estimatedSsdUsageField = document.getElementById('copilot-estimated-usage');
    if (estimatedSsdUsageField) {
        estimatedSsdUsageField.value = `${estimatedSsdUsagePerUserValue.toFixed(2)} GB`;
    }
    
    // Calculate metrics
    const chunkIncrease = newChunks - currentChunks;
    const chunkIncreasePercent = ((chunkIncrease / currentChunks) * 100);
    const memoryImpactGB = (chunkIncrease * bufferRate * users) / 100; // Simplified calculation
    const inorganicDemandGB = users * newChunks * bufferRate * 0.2; // Simplified calculation
    
    // Update display fields
    const chunkIncreaseField = document.getElementById('copilot-chunk-increase');
    if (chunkIncreaseField) {
        chunkIncreaseField.value = `${(chunkIncrease * 100).toFixed(1)}% (+${chunkIncreasePercent.toFixed(1)}%)`;
    }
    
    const memoryImpactField = document.getElementById('copilot-memory-impact');
    if (memoryImpactField) {
        memoryImpactField.value = `${memoryImpactGB.toFixed(2)} GB`;
    }
    
    // Update Upper Bound Inorganic Demand field (previously Total Inorganic Demand)
    // Formula: Users × Upper Bound SSD Usage Per User × Storage Optimization Ratio × Buffer Rate
    const upperBoundSsdUsageGB = ssdUsagePerUser; // Use the calculated value
    const storageOptRatioUpperBound = parseFloat(document.getElementById('copilot-current-chunks')?.value || 0.4);
    const bufferRateForUpperBound = parseFloat(document.getElementById('copilot-buffer-rate')?.value || 1.2);
    
    // Calculate in GB
    const upperBoundInorganicDemandGB = users * upperBoundSsdUsageGB * storageOptRatioUpperBound * bufferRateForUpperBound;
    
    const inorganicDemandField = document.getElementById('copilot-inorganic-demand');
    if (inorganicDemandField) {
        inorganicDemandField.value = `${upperBoundInorganicDemandGB.toFixed(2)} GB`;
    }

    // Calculate and update Estimated Inorganic Demand field
    const estimatedSsdUsagePerUser = parseFloat(document.getElementById('copilot-estimated-usage')?.value || 1.8);
    const storageOptRatioEstimated = parseFloat(document.getElementById('copilot-current-chunks')?.value || 0.4);
    const bufferRateEstimated = parseFloat(document.getElementById('copilot-buffer-rate')?.value || 1.2);

    // Estimated Inorganic Demand = Users × Estimated SSD Usage Per User × Storage Optimization Ratio × Buffer Rate
    const estimatedInorganicDemandGB = users * estimatedSsdUsagePerUser * storageOptRatioEstimated * bufferRateEstimated;

    const estimatedInorganicDemandField = document.getElementById('copilot-estimated-inorganic-demand');
    if (estimatedInorganicDemandField) {
        estimatedInorganicDemandField.value = `${estimatedInorganicDemandGB.toFixed(2)} GB`;
    }
}

// Helper function to get Copilot average query volume
function getCopilotAvgQueryVolume() {
    const avgQueryVolumeField = document.getElementById('copilot-avg-query-volume');
    return parseFloat(avgQueryVolumeField?.value || 500);
}

// Helper function to get user count for a specific forest
function getUserCountForForest(forest) {
    // Forest-specific user count mapping (simplified for demo)
    const forestUserCounts = {
        'north-america': 50000,
        'europe': 35000,
        'asia-pacific': 45000,
        'south-america': 15000,
        'africa': 8000
    };
    
    return forestUserCounts[forest] || 10000; // Default fallback
}
