import { useEffect, useState } from "react";

export function Counter() {
   /* ---------------- STATE ----------------*/

   // Main counter value (single source of truth)
   const [count, setCount] = useState(0);

   // History of all count values
   const [history, setHistory] = useState<number[]>([]);

   // Step value for increment / decrement
   const [step, setStep] = useState(1);

   // Used only to show "Changes saved" message
   const [saved, setSaved] = useState(false);

   /* ---------------- LOAD FROM LOCALSTORAGE (ON MOUNT) ----------------*/
   // This runs only once when the page loads
   useEffect(() => {
      // Get the saved 'history' string from localStorage
      const storedHistory = localStorage.getItem("history");
      // Get the saved 'step' string from localStorage
      const storedStep = localStorage.getItem("step");

      // Check if there is any saved history
      if (storedHistory) {
         // Parse the JSON string from localStorage into a JavaScript array
         const parsedHistoryArray = JSON.parse(storedHistory);
         // Update the React state 'history' with the parsed array
         setHistory(parsedHistoryArray);

         /* Set the count to the last value in the history array
          *This ensures that the current count matches the most recent saved value*/
         if (parsedHistoryArray.length > 0) {
            setCount(parsedHistoryArray[parsedHistoryArray.length - 1]);
         }
      }
      // Check if a step value was saved
      if (storedStep) {
         /* Convert the saved step string into a number
          *and update the React state 'step' with it*/
         setStep(Number(storedStep));
      }
   }, []); // The empty dependency array means this effect runs only ONCE when the component mounts

   /*---------------- INCREMENT ----------------*/
   /*  Increases count by the current step value- (step is a variable)
    * Uses previous state to ensure correct updates
    *History is updated*/

   const increment = () => {
      /* Calculate the new counter value by adding the current step
       * 'count' is the current state, 'step' is how much we want to increase*/
      const newCount = count + step;

      /* Update the React state 'count' with the new value
       *This will trigger a re-render and update the UI*/
      setCount(newCount);

      /* History depends on user action, so we update it here
       *Updates the history state by adding the new count.
       *prev represents the old history array.
       *[...prev, newCount] creates a new array with all previous values plus the new one (important for React to detect changes).*/
      setHistory((prev) => [...prev, newCount]);
   };

   // ---------------- DECREMENT ----------------
   // Same logic as increment

   const decrement = () => {
      const newCount = count - step;
      setCount(newCount);
      setHistory((prev) => [...prev, newCount]);
   };

   // ---------------- SAVE TO LOCALSTORAGE ----------------
   /* ALL saving happens in ONE place
    * This effect runs whenever count, history, or step changes*/

   useEffect(() => {
      /* When any of count, history, or step changes, start the auto-save process
       *Reset the 'saved' flag to false immediately
       *This means we are in the process of saving*/
      setSaved(false);

      /*Start a timer to save the data after 1000 milliseconds (1 second)
       * The delay prevents saving too frequently during rapid changes*/
      const timer = setTimeout(() => {
         /* Save the current 'count' value to localStorage
          *Convert it to a string because localStorage only stores strings*/
         localStorage.setItem("count", count.toString());

         /* Save the 'history' array to localStorage
          * Convert it to a JSON string so we can retrieve it later*/
         localStorage.setItem("history", JSON.stringify(history));

         // Save the 'step' value to localStorage
         localStorage.setItem("step", step.toString());

         // Set the 'saved' flag to true to indicate saving is complete
         setSaved(true);
      }, 1000);

      /*Cleanup function: if the effect runs again before 1 second
       * cancel the previous timer to prevent overlapping saves*/
      return () => clearTimeout(timer);

      // Dependency array: the effect runs whenever any of these change
   }, [count, history, step]);

   /* ---------------- KEYBOARD SUPPORT ----------------*/
   /* ArrowUp → increment
    *ArrowDown → decrement*/

   useEffect(() => {
      /* Check if the pressed key is the "ArrowUp" key
      // If so, call the increment function to increase the counto OR viceversa*/
      const handleKey = (e: KeyboardEvent) => {
         if (e.key === "ArrowUp") increment();
         if (e.key === "ArrowDown") decrement();
      };

      /* Attach the keyboard event listener to the whole document
       * This means anywhere on the page, pressing the arrow keys will work*/
      document.addEventListener("keydown", handleKey);

      /* Cleanup function: remove the keyboard listener when the component unmounts
       *or when this effect re-runs (to prevent multiple listeners)*/
      return () => document.removeEventListener("keydown", handleKey);

      /* Dependency array: effect re-runs whenever 'count' or 'step' changes
       * Ensures the handleKey function always uses the latest 'increment', 'decrement', and 'step'*/
   }, [count, step]); // depends on latest values

   /* ---------------- RESET ----------------*/
   //  Reset clears BOTH state AND localStorage

   const reset = () => {
      /* Reset the counter value to 0
       * This updates the React state 'count' and triggers a re-render*/
      setCount(0);

      /* Clear the history array
       * After this, the list of past counts displayed in the UI will be empty*/
      setHistory([]);

      /* Reset the step value to the default of 1
       * Ensures the increment/decrement step is back to default*/
      setStep(1);

      /* Clear all saved data in localStorage
       * This removes saved count, history, and step
       * So refreshing the page will start fresh*/
      localStorage.clear();
   };

   /* ---------------- UI ----------------*/

   return (
      <div>
         {/* Display current count */}
         <h2>Current Count: {count}</h2>

         {/* Counter buttons */}
         <button onClick={decrement}>Decrement</button>
         <button onClick={increment}>Increment</button>
         <button
            onClick={reset}
            style={{ backgroundColor: "red", color: "white" }}>
            Reset
         </button>

         {/* Step Inout */}
         <div>
            Step Value:
            <input
               type="number"
               value={step}
               onChange={(e) => setStep(Number(e.target.value))}
               style={{
                  width: "60px",
                  padding: "2px",
                  fontSize: "14px",
                  marginTop: "10px",
                  marginLeft: "5px",
               }}></input>
         </div>
         {saved && <p>Changes saved.</p>}
         <p>Count History</p>

         {/* History display */}
         {/*key helps React track list items efficiently*/}
         <ul>
            {history.map((h, i) => (
               <li key={i}>{h}</li>
            ))}
         </ul>
         <p>Use ArrowUp to increment and ArrowDown to decrement.</p>
      </div>
   );
}
