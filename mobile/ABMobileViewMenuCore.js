import ABMobileView from "../../platform/mobile/ABMobileView.js";

const ABViewMenuPropertyComponentDefaults = {
   orientation: "x", // {string} "x" buttons in a row, "y" buttons stacked
   buttons: [],
   // {array} the buttons to show, in order:
   // {
   //    id: {string} unique id for this button (used in data-cy),
   //    label: {string} button text,
   //    icon: {string} framework7 icon name, e.g. "pencil" (optional),
   //    color: {string} framework7 color name: "", "green", "orange", ...,
   //    action: {string} "back" | "page",
   //    pageID: {string} the ABMobilePage.id to open when action == "page",
   //    useRule: {bool} only enable this button when the rule below passes,
   // }
   dataviewID: null,
   // {string} optional ABDataCollection.id. The rule reads its cursor.
   ruleField: "",
   // {string} ABField.id on the datacollection's object
   ruleValues: [],
   // {array} buttons with .useRule are enabled only when the cursor's
   // ruleField value is one of these.
};

const ABViewDefaults = {
   key: "mobile-menu", // {string} unique key for this view
   icon: "th-large", // {string} fa-[icon] reference for this view
   labelKey: "Menu", // {string} the multilingual label key for the class label
};

export default class ABMobileViewMenuCore extends ABMobileView {
   constructor(values, application, parent, defaultValues) {
      super(values, application, parent, defaultValues || ABViewDefaults);
   }

   static common() {
      return ABViewDefaults;
   }

   static defaultValues() {
      return ABViewMenuPropertyComponentDefaults;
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

      const D = ABViewMenuPropertyComponentDefaults;
      this.settings.orientation = this.settings.orientation || D.orientation;
      if (!Array.isArray(this.settings.buttons)) this.settings.buttons = [];
      if (!Array.isArray(this.settings.ruleValues)) {
         // the designer can hand us "a,b,c"
         this.settings.ruleValues = (this.settings.ruleValues || "")
            .split(",")
            .map((v) => v.trim())
            .filter((v) => v);
      }

      // we are not allowed to have sub views:
      this._views = [];
   }

   toObj() {
      const obj = super.toObj();
      obj.viewIDs = [];
      return obj;
   }

   /**
    * @method buttons()
    * return the button definitions, with defaults filled in.
    * @return {array}
    */
   buttons() {
      return (this.settings.buttons || []).map((b, i) => {
         return {
            id: b.id || `${i}`,
            label: b.label || "",
            icon: b.icon || "",
            color: b.color || "",
            action: b.action == "page" ? "page" : "back",
            pageID: b.pageID || "",
            useRule: !!b.useRule,
         };
      });
   }

   /**
    * @method ruleField()
    * return the ABField the rule checks, or null when there is no rule.
    * @return {ABField|null}
    */
   ruleField() {
      if (!this.settings.ruleField || !this.settings.dataviewID) return null;
      const object = this.datacollection?.datasource;
      return object?.fieldByID(this.settings.ruleField) || null;
   }

   /**
    * @method rulePasses()
    * check the rule against a record.
    * Matches the stored value, or the formatted value (so a list field
    * works with either the option id or the option text).
    * @param {obj} record
    * @return {bool}
    */
   rulePasses(record) {
      const field = this.ruleField();
      if (!field) return true;
      if (!record) return false;

      const allowed = (this.settings.ruleValues || []).map((v) => `${v}`);
      const raw = record[field.columnName];
      let formatted = raw;
      try {
         formatted = field.format(record);
      } catch {
         // some fields can't format a partial record; use the raw value
      }
      return [raw, formatted]
         .filter((v) => v !== undefined && v !== null)
         .some((v) => allowed.indexOf(`${v}`) > -1);
   }
}
