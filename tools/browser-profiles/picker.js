function run(items) {
  const app = Application.currentApplication();
  app.includeStandardAdditions = true;
  app.activate();
  try {
    if (!items.length)
      return (
        app
          .displayDialog("Nome del profilo dedicato (vuoto per Talia)", {
            withTitle: "Browser Profiles MCP",
            defaultAnswer: "",
            buttons: ["Annulla", "Crea"],
            cancelButton: "Annulla",
            defaultButton: "Crea",
          })
          .textReturned.trim() || "Talia"
      );
    const result = app.chooseFromList(items, {
      withTitle: "Browser Profiles MCP",
      withPrompt:
        "Quale profilo autorizzi per questa sessione MCP? Le chat che usano il connettore condividono la sessione.",
      defaultItems: [items[0]],
      okButtonName: "Continua",
      cancelButtonName: "Annulla",
    });
    return result ? result[0] : "";
  } catch (error) {
    if (error.errorNumber === -128) return "";
    throw error;
  }
}
