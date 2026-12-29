# AI Log

| # | Activity | What we asked | What the AI gave | Kept / Changed / Rejected | Why |
|---|----------|---------------|------------------|---------------------------|-----|
| 1 | Setup | Help setting up our project and teaching us step by step | Commands to check Node, npm and Git, create the folder and set ES modules; a .gitignore and this log | Kept | The version checks, first commit and first push worked. |
| 2 | 1 | Help building the list, detail and create/edit pages | HTML code for index.html, item.html and form.html | Kept | The pages showed the content, but looked plain without CSS. |
| 3 | 1 | Said the website looked too plain with no design | A styles.css file and a link line for each page | Kept | The design did not show at first, so we had to check the link and files. |
| 4 | 1 | Help with the login and register pages | HTML code for login.html and register.html | Kept | Our register page first had the login form, so we replaced that section. |
| 5 | 1 | How to check the register form and show errors beside each field | validators.js, register.js and a red .error style | Kept | All three tests passed: empty boxes, mismatched passwords, and valid input. |
| 6 | 1 | Help validating the login form, then asked for the complete register.js and validators.js | showError.js, login.js, and the full files including the password check | Kept | Login and register both showed red error messages when empty. |
| 7 | 1 | Help checking the add item form, then asked for the complete validators.js | validateItem, itemForm.js, a script line for form.html and the full validators.js | Kept | Saving an empty item form showed four red error messages. |
| 8 | 1 | Asked if a video was really needed, then chose to record audio instead | An audio element for item.html with a written transcript | Kept | The audio played on the tent page. |
| 9 | 1 | Redesign the website so it looks like a real rental system | New styles.css and updated HTML pages | Kept | The register page showed the new design with the green button and centered card. |
| 10 | 1 | Add a Show password checkbox to login and register | showPassword.js, the checkbox HTML and styles | Kept | It first did not work because showPassword.js gave a 404; we fixed the file in src/js. |
| 11 | 2 | Compute the rental fee as a pure function | Reviewed computeRentalFee in logic.js and fixed the demo import path in try.js | Kept | The demo now prints the formatted fee and the expected validation message. |
| 12 | 2 | Show a rental-fee estimate on the tent page | A small form that calls computeRentalFee and formats the result as PHP | Kept | The estimate updates on submit and cannot exceed the number of tents available. |
| 13 | 2 | Make rental input errors visible | Let the calculator handle invalid values itself and clear the old estimate when an input changes | Kept | Browser validation had been blocking the handler and leaving a stale amount on screen. |
| 14 | 3 | Separate the rental calculator into MVC parts | Added a rental model for rules, view helpers for the page, and a controller for form events | Kept | The same estimate and validation behavior now has clear Model, View, and Controller responsibilities. |
| 15 | 4 | Review and clean up the front end | Removed the registration script from the equipment list, fixed the search script path, and rejected non-numeric item rates | Kept | The equipment list and filters now work without unrelated script errors, and invalid rates cannot pass item validation. |
| 16 | 5 | Add an Express REST API for equipment | Added CRUD API routes, connected the equipment list and add-item form, and documented how to run the server | Kept | Equipment data now loads from the API, and new items can be added through the form. |