sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "project4/model/models"
], (UIComponent,JSONModel, models) => {
    "use strict";

    return UIComponent.extend("project4.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);
            jQuery.sap.includeScript("project4/libs/xlsx/xlsx.full.min.js");

            this._loadScripts();
            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // Initialize products model
            const oProductsModel = new JSONModel({
                Products: [],
                Counts: {
                    Total: 0,
                    Ok: 0,
                    Average: 0,
                    OutOfStock: 0,
                    Selecteditems:0,
                    NotSelecteditems:0
                },
                Supplier:[],
                Comment:[]
            });
            
            this.setModel(oProductsModel, "products");
            

            // enable routing
            this.getRouter().initialize();
        },
        _loadScripts() {
            return Promise.all([
                this._loadScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js")
            ]);     
        },
        _loadScript(url) {
            return new Promise((resolve, reject) => {
                let script = document.createElement("script");
                script.src = url;
                script.onload = () => {
                    console.log(`Loaded: ${url.split('/').pop()}`);
                    
                    // Special check for XLSX
                    if (url.includes('xlsx')) {
                        if (typeof XLSX !== 'undefined') {
                            console.log(" XLSX version:", XLSX.version);
                        } else {
                            console.warn(" XLSX loaded but not available in window");
                        }
                    }
                    resolve();
                };
                script.onerror = (error) => {
                    console.error(` Failed to load: ${url}`, error);
                    reject(error);
                };
                document.head.appendChild(script);
            });
        },
    });
});