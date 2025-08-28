public with sharing class externalActionFlow {
    @AuraEnabled
    public static void runUpdateAccountWebsiteFlow(String newWebsite) {
        Map<String, Object> inputs = new Map<String, Object>{
            'recordId' => '001Hn000020OOJyIAO',
            'newWebsite' => newWebsite
        };
        Flow.Interview.Update_Account_Website flowInterview =
            new Flow.Interview.Update_Account_Website(inputs);
        flowInterview.start();
    }

    @AuraEnabled
    public static List<Id> saveItems(List<SuperStoreItem__c> items) {
        upsert items;
        List<Id> ids = new List<Id>();
        for (SuperStoreItem__c i : items) {
            ids.add(i.Id);
        }
        return ids;
    }
} 