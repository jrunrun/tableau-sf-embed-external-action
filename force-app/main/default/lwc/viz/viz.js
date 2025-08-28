import {
    LightningElement,
    wire
} from 'lwc';

import { CurrentPageReference } from 'lightning/navigation';
import { loadScript } from 'lightning/platformResourceLoader';
import getTableauEnvConfig from '@salesforce/apex/CATokenGenerator.getTableauEnvConfig';

// Apex methods
import getUserDetails from '@salesforce/apex/CATokenGenerator.getUserDetails';
import generateJWT from '@salesforce/apex/CATokenGenerator.generateJWT';
import runUpdateAccountWebsiteFlow from '@salesforce/apex/externalActionFlow.runUpdateAccountWebsiteFlow';
import saveItems from '@salesforce/apex/externalActionFlow.saveItems';

export default class Viz extends LightningElement {
    // Properties

    // Tableau Embed v3 API properties
    baseUrl;
    SCRIPT_PATH = '/js/tableau/tableau.embedding.latest.min.js';
    SCRIPT_PATH_ALT;


    isInitialized = false;

    // Tableau Environment properties
    server;
    site;

    // User details for JWT generation
    userDetails;
    jwt;
    tokenType = 'SSO';
    
    // URL Parameters
    emailWorkbook;
    emailView;
    params = '?:embed=y';

    // Tableau viz properties
    viz;
    sheet;
    contentUrl;
    
    // Selected marks data
    concatenatedString = '';
    items = {};


    @wire(CurrentPageReference)
    getStateParameters(currentPageReference) {
        if (currentPageReference) {
            this.emailWorkbook = currentPageReference.state.wb;
            this.emailView = currentPageReference.state.view;

            console.log('currentPageReference.state', JSON.stringify(currentPageReference.state, null, 2));
            console.log('emailWorkbook', this.emailWorkbook);
            console.log('emailView', this.emailView);
        }

        // Set contentUrl based on presence of parameters
        if (this.emailWorkbook && this.emailView) {
            // https://10ax.online.tableau.com/#/site/rcgsepulse/views/InventoryStockouts/SupplyChainKPI?:iid=1
            // https://10ax.online.tableau.com/#/site/rcgsepulse/views/InventoryStockouts/SupplierDashboard

            this.contentUrl = 'https://10ax.online.tableau.com/t/rcgsepulse/views/' + this.emailWorkbook + '/' + this.emailView + this.params;
        } else {
            this.contentUrl = 'https://10ax.online.tableau.com/t/rcgsepulse/views/E-BikeLLCSalesAnalysisV2/SalesAnalysis';
        }
    }

    async init() {

        // Get the current domain dynamically
        this.baseUrl = window.location.origin;
        console.log('Current Domain: ' + this.baseUrl);

        this.SCRIPT_PATH_ALT = '/sfsites/c' + this.SCRIPT_PATH;

        // Load the Tableau Embed v3 API script
        loadScript(this, this.baseUrl + this.SCRIPT_PATH)
            .then(() => {
                console.log('Tableau Embed v3 API script loaded successfully.');
            })
            .catch(() => {
                console.log('Tableau Embed v3 API script failed to load using ' + this.SCRIPT_PATH + ' - now trying ' + this.SCRIPT_PATH_ALT);
                return loadScript(this, this.baseUrl + this.SCRIPT_PATH_ALT);
            })
            .then(() => {
                // Apex stub: getTableauEnvConfig
                return getTableauEnvConfig({
                    siteName: 'rcgsepulse'
                });
            })
            .then(result => {
                this.server = result[0].TableauCloud__c;
                this.site = result[0].SiteName__c;
                // Apex stub: getUserDetails
                return getUserDetails();
            })
            .then(result => {
                this.userDetails = result;
                console.log('userDetails: ' + JSON.stringify(this.userDetails));
                // Apex stub: generateJWT
                return generateJWT({
                    tokenType: this.tokenType,
                    siteName: this.site
                });
            })
            .then(result => {
                this.jwt = result;
                console.log('JWT: ' + this.jwt);
                console.log('Link to decode JWT: https://jwt.io/#debugger-io?token=' + this.jwt);
                this.initViz();
            })
            .catch(error => {
                console.log('error: ' + JSON.stringify(error));
            });
    }

    renderedCallback() {
        console.log('renderedCallback fired!');
        console.log('The current value of this.isInitialized is: ' + this.isInitialized);
        if (!this.isInitialized) {
            this.init();
            this.isInitialized = true;
            console.log('Initializing component, and setting this.isInitialized to: ' + this.isInitialized);
        } else {
            console.log('renderedCallback previously called so skipping init()');
        }
    }

    get tableauContainer() {
        const container = this.template.querySelector('.tableau-target-div');
        console.log('tableauContainer: ' + JSON.stringify(container));
        return container;
    }

    get itemsDisplay() {
        return this.items ? JSON.stringify(this.items, null, 2) : '';
    }

    async initViz() {
        const container = this.tableauContainer;
        if (container) {
            // Set viz properties
            // container.height = '770px';
            // container.width = '1280px';
            container.token = this.jwt;
            container.src = 'https://10ax.online.tableau.com/t/rcgsepulse/views/' + this.emailWorkbook + '/' + this.emailView + this.params;
            container.hideTabs = true;
            container.toolbar = 'hidden';

            console.log('container.token: ' + container.token);
            console.log('container.src: ' + container.src);

            let tableauVizElement = this.template.querySelector('[data-id="tableauViz"]');

            // Listen for the 'firstinteractive' event, which is fired when the viz has finished loading
            tableauVizElement.addEventListener('firstinteractive', (onFirstInteractiveEvent) => {
                console.log('viz loaded!');
                console.log('target: ' + onFirstInteractiveEvent.target);
                this.viz = onFirstInteractiveEvent.target;
                this.sheet = this.viz.workbook.activeSheet;
                console.log('sheet name: ' + this.sheet.name);
                console.log('sheetType: ' + this.sheet.sheetType);

                // Add mark selection changed event listener using Tableau Embedding API v3
                this.viz.addEventListener('markselectionchanged', this.getSelectedMarks.bind(this));
            });
        }
    }

    async handleRunFlow() {
        try {
            await runUpdateAccountWebsiteFlow({
                newWebsite: this.concatenatedString
            });

           
            
            // Optionally, show a success message
            // this.dispatchEvent(new ShowToastEvent({ title: 'Success', message: 'Flow executed', variant: 'success' }));
        } catch (error) {
            // Optionally, show an error message
            // this.dispatchEvent(new ShowToastEvent({ title: 'Error', message: error.body.message, variant: 'error' }));
            console.error('Error running flow:', error);
        }
    }
    

    async saveItems() {
        const ids = await saveItems({ items: [this.items] });
        console.log('Saved record Ids:', ids);
    }

    transformTableauData(tableauResponse) {
        // Field mapping from Tableau column names to Salesforce field names
        const fieldMapping = {
            'CNTD(Customer Name)': 'Customers__c',
            'Region': 'Region__c',
            'SUM(Sales)': 'Sales__c',
            'SUM(Profit)': 'Profit__c',
            'SUM(Quantity)': 'Quantity__c'
        };

        // Get the first data table
        const dataTable = tableauResponse.data[0];
        const columns = dataTable._columns;
        const firstRow = dataTable._data[0];

        // Create the base object with sobjectType
        const result = {
            sobjectType: 'SuperStoreItem__c',
            Name: 'test justin' // Keeping the hardcoded name as in original
        };

        // Map columns to values using the field mapping
        columns.forEach((column, index) => {
            const tableauFieldName = column._fieldName;
            const salesforceFieldName = fieldMapping[tableauFieldName];
            
            if (salesforceFieldName && firstRow[index]) {
                // Use _value for the actual data value
                result[salesforceFieldName] = firstRow[index]._value;
            }
        });

        return result;
    }

    async getSelectedMarks(event) {
        try {
            const marksSelected = await event.detail.getMarksAsync();
            // Get the first DataTable for our selected marks (usually there is just one)
            const marksData = marksSelected.data[0].data;

            // Map the data into a format for display, etc.
            console.log('Selected marks data:', marksData);
            
            // Extract all _formattedValue properties and concatenate them
            const formattedValues = marksData.flat().map(item => item.formattedValue);
            const concatenatedString = formattedValues.join(' | ');
            
            console.log('Concatenated formatted values:', concatenatedString);
            
            // Update the UI with the concatenated string
            this.concatenatedString = concatenatedString;

            // Transform the Tableau marks data into format to update custom object (e.g. SuperStoreItem__c)
            this.items = this.transformTableauData(marksSelected);

            // await this.saveItems();
            
        } catch (error) {
            console.error('Error getting selected marks:', error);
        }
    }
}