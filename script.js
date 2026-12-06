 //Name: Nadine Hall
 //Description:Hunting Log web app using jQuery. 
 // gets the user's location, fetches sunrise, sunset, and temperature data 
 // from API using Axios, and saves the logs in localStorage so saved trips reload automatically.
 
 
 //   Function to get Location. Returns a promise that resolves into {lat, long}
      function getLocation() {
        // Create a new promise
        let locationPromise = new Promise((resolve, reject) => {
          // Access the current position of the user:
          navigator.geolocation.getCurrentPosition((pos) => {
            // Grab the lat and long
            let long = pos.coords.longitude;
            let lat = pos.coords.latitude;
            // If you can get those values: resolve with an object or reject if not
            resolve({ lat, long });
          }, reject);
        });
        //   return the promise
        return locationPromise;
      }


// Write your code here:


//---TODO 1---
//Handle form submission using jQuery
$("#tripForm").on("submit", async function (event){
  //Prevent browser default reload on submit
  event.preventDefault();



  //extract date and notes using FormData
  try{
    //extract date and notes using FormData
    const formData = new FormData($("#tripForm")[0]);
    const date = formData.get("tripDate");
    const notes = formData.get("notes")

    //call getlocation () to retrieve user latitude and longitude
    const {lat, long} = await getLocation();

    //Build Open-Metro URL from the coordinates and fetch the weather using Axios
    const apiURL = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&daily=sunrise,sunset&current=temperature_2m&timezone=auto&forecast_days=1&temperature_unit=fahrenheit`

    const response = await axios.get(apiURL);
    const weatherData = response.data;

    //read daily array index and current temp from the API
    const sunrise = weatherData.daily.sunrise[0];
    const sunset = weatherData.daily.sunset[0];
    const temperature = weatherData.current.temperature_2m;

    //construct a logEntry object matching the required shape
    const logEntry = {
      latitude: lat,
      longitude: long,
      date: date,
      sunriseTime: sunrise,
      sunsetTime: sunset,
      notes: notes,
      temperature: temperature,
    };

    //Save the entry to local storage under the key huntingLogs
    const storedLogs = localStorage.getItem("huntingLogs")

    //If huntingLogs exists, JSON.parse() it, push the new entry, then JSON.stringify() and save.
    //If not, create a new array containing the entry and save it.
    let huntingLogs;
    if(storedLogs){
      huntingLogs = JSON.parse(storedLogs);
    }else{
      huntingLogs = [];
    }

    huntingLogs.push(logEntry);
    localStorage.setItem("huntingLogs", JSON.stringify(huntingLogs));

    //Refresh the UI display
    loadLogs();

  }catch(error){
    console.log(error);
  }
});


//--TODO 2 LoadLogs() (displaying logs with jQuery)
function loadLogs(){
  const $container = $("#logContainer");

  //read and parse existing logs into an array
  const storedLogs = localStorage.getItem("huntingLogs");

  const huntingLogs = storedLogs ? JSON.parse(storedLogs) : [];

  //if the array is empty, leave a friendly "no logs" message
  if (huntingLogs.length === 0){
    $container.html(`<p>No Logs.</p>`)
    return;
  }

  //iterate over the array and build HTML for each log item.
  let html = "";
  huntingLogs.forEach((log) => {
    html += `
      <p>Date: ${log.date}</p>
      <p>Coordinates: Latitude: ${log.latitude}, Longitude: ${log.longitude}</p>
      <p>Sunrise: ${log.sunriseTime}, Sunset: ${log.sunsetTime}</p>
      <p>Temperature: ${log.temperature}</p>
      <p>Notes: ${log.notes}</p>
    `
  });

  //set the containers HTML
  $container.html(html);
  }

//call loadLogs when the page loads
$(document).ready(function(){
  loadLogs();
})


