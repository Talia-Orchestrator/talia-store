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
    if (items[0] === "existing-chrome-picker") {
      const result = app.chooseFromList(items.slice(3), {
        withTitle: items[1], withPrompt: items[2],
        okButtonName: "Usa profilo", cancelButtonName: "Annulla",
      });
      return result ? result[0] : "";
    }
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
