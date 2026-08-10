

  

  

    window.onload = function () {

         let greetings = "Thank You! Please Enjoy Using This App";
        
      let userInput = prompt("Please Enter Your Name:");
     

      if (!userInput || userInput.trim() === "") {
        userInput = "You didn’t enter anything 😅";
      }

      document.getElementById("outputBox").innerHTML = `
        ✨${greetings}, ${userInput}
      `;
    };
  
