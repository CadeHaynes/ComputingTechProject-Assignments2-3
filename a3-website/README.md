<img width="468" height="638" alt="image" src="https://github.com/user-attachments/assets/7ad1dca0-5592-4420-9345-a58894a51545" />DEPENDENCIES:

* FastAPI
* Uvicorn
* Pydantic
* NumPy
* Pandas
* PathLib
* Scikit Learn
* * React / Node.js (for frontend)<img width="468" height="27" alt="image" src="https://github.com/user-attachments/assets/a3af204d-2525-475c-a22e-a55e457ee50d" />




LAUNCHING THE WEB PAGE:

Step 1:
Open Command Prompt as an administrator



Step 2:
CD into a3-website (Navigate to the project directory)



Step 3:
Type "npm start" then hit enter.

The website should pop up in your default web browser.



Step 4:

Open a new Command Prompt and CD into a3-website/backend



Step 5:

Type "uvicorn WebBackEnd:app --reload --port 5000" then hit enter.

This will run the Flask backend



SCANNING EMAILS:

Step 1 (Starting from Home Page):

Drag \& drop any number of .txt files into the file window (optional).

(If you drop a non-txt file, it will not be scanned.)



Step 2:

Type anything into the text window (optional).



Step 3:

If either step 1 or 2 was performed (or both), press the 'Analyse' button.



Step 4:

The model will run on the backend, and once completed will show the results for each file and text input in the results window.

During this step, a report file will also be created with the name being the current date and will contain the strings and results.

If there already is a report file with the same date, the results will instead be added to the pre-existing file.



Step 5:

To see a detailed summary of all the results for a report file, navigate to Reports, then select which date you'd like to access.
The reports show all predictions, confidence scores, and visual analytics.

After a short delay, the Report page should show have a link for all files within the /backend/reports directory.

