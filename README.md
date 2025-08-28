# sf-embed-external-action

A Salesforce DX project for embedding external actions with Tableau integration.

## Setup Instructions

### Tableau Connected App Configuration

This project requires Tableau Connected App credentials to be configured. Follow these steps to set up your environment:

1. **Choose your record name** (e.g., `myapp`, `production`, etc.)
2. **Copy and rename the template file:**
   ```bash
   cp force-app/main/default/customMetadata/TableauConnectedApp.YOUR_RECORD_NAME.md-meta.xml.template \
      force-app/main/default/customMetadata/TableauConnectedApp.YOUR_RECORD_NAME.md-meta.xml
   ```
3. **Update YOUR_RECORD_NAME** in the file contents and name match your record name

4. **Update the configuration file** with your actual Tableau credentials:
   - `SiteName__c`: Your Tableau site name
   - `TableauCloud__c`: Your Tableau Cloud URL (e.g., `https://your-instance.online.tableau.com`)
   - `clientId__c`: Your Tableau Connected App client ID
   - `kid__c`: Your Tableau Connected App key ID
   - `secret__c`: Your Tableau Connected App secret

5. **Deploy the custom metadata** to your Salesforce org:
   ```bash
   sfdx force:source:deploy -p force-app/main/default/customMetadata/TableauConnectedApp.YOUR_RECORD_NAME.md-meta.xml
   ```

### Security Note

All `TableauConnectedApp.*.md-meta.xml` files contain sensitive credentials and are excluded from version control via `.gitignore`. Never commit these files to a public repository.

## How Do You Plan to Deploy Your Changes?

Do you want to deploy a set of changes, or create a self-contained application? Choose a [development model](https://developer.salesforce.com/tools/vscode/en/user-guide/development-models).

## Configure Your Salesforce DX Project

The `sfdx-project.json` file contains useful configuration information for your project. See [Salesforce DX Project Configuration](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_ws_config.htm) in the _Salesforce DX Developer Guide_ for details about this file.

## Read All About It

- [Salesforce Extensions Documentation](https://developer.salesforce.com/tools/vscode/)
- [Salesforce CLI Setup Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_intro.htm)
- [Salesforce DX Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_intro.htm)
- [Salesforce CLI Command Reference](https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_reference.meta/sfdx_cli_reference/cli_reference.htm)
