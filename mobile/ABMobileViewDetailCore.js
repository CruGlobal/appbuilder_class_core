import ABMobileView from "../../platform/mobile/ABMobileView.js";

const ABViewDetailPropertyComponentDefaults = {
   dataviewID: null,
   // {string} ABDataCollection.id. We show its cursor record.
   fields: [],
   // {array} the fields to show, in order:
   // {
   //    fieldID: {string} ABField.id on the datacollection's object,
   //    style: {string} "normal" | "title" | "total",
   //       normal: label on the left, value on the right
   //       title:  the value as a large heading (no label)
   //       total:  a colored bar with the label and value
   // }
   showLabel: 1,
   // {bool} show the field labels for "normal" rows
   emptyText: "",
   // {string} text to show when there is no cursor record
};

const STYLES = ["normal", "title", "total"];

const ABViewDefaults = {
   key: "mobile-detail", // {string} unique key for this view
   icon: "file-text-o", // {string} fa-[icon] reference for this view
   labelKey: "Detail", // {string} the multilingual label key for the class label
};

export default class ABMobileViewDetailCore extends ABMobileView {
   constructor(values, application, parent, defaultValues) {
      super(values, application, parent, defaultValues || ABViewDefaults);
   }

   static common() {
      return ABViewDefaults;
   }

   static defaultValues() {
      return ABViewDetailPropertyComponentDefaults;
   }

   /**
    * @method componentList
    * return the list of components available on this view to display in the editor.
    */
   componentList() {
      return [];
   }

   fromValues(values) {
      super.fromValues(values);

      const D = ABViewDetailPropertyComponentDefaults;
      if (!Array.isArray(this.settings.fields)) this.settings.fields = [];
      if (this.settings.showLabel === undefined) {
         this.settings.showLabel = D.showLabel;
      }
      this.settings.showLabel = parseInt(this.settings.showLabel) ? 1 : 0;
      this.settings.emptyText = this.settings.emptyText || D.emptyText;

      // we are not allowed to have sub views:
      this._views = [];
   }

   toObj() {
      const obj = super.toObj();
      obj.viewIDs = [];
      return obj;
   }

   /**
    * @method detailFields()
    * return the fields to show, in order, with their style.
    * Unknown field ids are skipped.
    * @return {array} [{ field: {ABField}, style: {string} }]
    */
   detailFields() {
      const object = this.datacollection?.datasource;
      if (!object) return [];

      return (this.settings.fields || [])
         .map((f) => {
            const field = object.fieldByID(f.fieldID);
            if (!field) return null;
            const style = STYLES.indexOf(f.style) > -1 ? f.style : "normal";
            return { field, style };
         })
         .filter((f) => f);
   }
}
