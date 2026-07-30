console.log("lets write some javascript")
let songs;
let currfolder;


function formatTime(totalSeconds) {

    if (isNaN(totalSeconds) || totalSeconds < 0) {
        return "00:00";
    }
    const minutes = Math.floor(totalSeconds / 60); // whole number of minutes
    const seconds = Math.floor(totalSeconds % 60); // whole number of seconds (no decimals)

    // Pad both with 0 if less than 10
    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(seconds).padStart(2, '0');

    return `${paddedMinutes}:${paddedSeconds}`;
}

async function getsongs(folder) {
    currfolder = folder
    let a = await fetch(`/${folder}/`);
    let response = await a.text();
    console.log(response)
    let div = document.createElement("div")
    div.innerHTML = response
    let as = div.getElementsByTagName("a")
    console.log(as)
    songs = []
    for (let i = 0; i < as.length; i++) {
        const element = as[i];
        if (element.href.endsWith("mp3")) {
             songs.push(element.href.split(`%5C`)[3])
        }


    }
    console.log(songs)
    //UPDATE YOUR LIBRARY AND SHOW ALL THE SONGS IN THE PLAYLIST
    let songul = document.querySelector(".SongLists").getElementsByTagName("ul")[0]
    songul.innerHTML = ""
    for (const song of songs) {
        songul.innerHTML = songul.innerHTML + `      <li>
                            <img src="img/music.svg" class="invert" alt="">
                            <div class="info">
                            <div>${song.replaceAll("%20", " ")}</div>
                            <div>DJ Samad</div>
                            </div >
                            <div class="playnow">
                            <span>Play Now</span>
                            <img src="img/play2.svg" class="invert" alt="">
                            </div> </li > `

    }

    //attach an event-listener to all the songs

    //converts all the Li's in songlists in an array
    let f = Array.from(document.querySelector(".SongLists").getElementsByTagName("li"))
    //targets each element of the array
    f.forEach(e => {
        e.addEventListener("click", element => {
            //selects the name of the songs
            console.log(e.querySelector(".info").firstElementChild.innerHTML)
            playmusic(e.querySelector(".info").firstElementChild.innerHTML.replaceAll("&amp;", "&").trim())
        })

    })
    //To do the above code in one line
    // Array.from(document.querySelector(".SongLists").getElementsByTagName("li")).forEach(e=>{
    //     console.log(e)
    // })

    
   

    return songs
}
let currentSong = new Audio()


let playmusic = (track, pause = false) => {
    currentSong.src = `/${currfolder}/` + track
    if (!pause) {
        currentSong.play()
        playno.src = "img/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00/00:00"
}

async function displayalbums() {
    let a = await fetch(`/songs/`);
    // console.log(a)
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response
    let anchors = div.getElementsByTagName("a")
    // console.log(anchors)
    let cardcontainer = document.querySelector(".cardcontainer")
    let array = Array.from(anchors)
    // console.log(array)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        if (e.href.includes("%5C") && !e.href.includes("htaccess")) {
            let folder = e.href.split("%5C")[2]
            // console.log(folder)
            //fetch the metadata of each folder-
            let a = await fetch(`/songs/${folder}/info.json`)
            let response = await a.json()
            // console.log(response)
            cardcontainer.innerHTML = cardcontainer.innerHTML + `
            
                    <div class="card"  data-folder="${folder}">
                        <div class="play">
                            <svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="50" cy="50" r="48" fill="#1fdf64" />

                                <polygon points="40,30 70,50 40,70" fill="black" />
                            </svg>
                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="">
                        <h2> ${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`

        }

    }
    //load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`)
            console.log(songs)
        })
    })

}

async function main() {


    //GET THE LIST OF ALL SONGS
    await getsongs("songs/ncs")
    // console.log(songs)

    playmusic(songs[0], true)

    displayalbums()
    //ADD AN EVENT LISTENER TO PLAY,NEXT AND PREVIOUS

    playno.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            playno.src = "img/pause.svg"
        }
        else {
            currentSong.pause()
            playno.src = "img/play2.svg"
        }
    })

    //TO UPDATE TIME
    currentSong.addEventListener("timeupdate", () => {
        console.log(currentSong.currentTime, currentSong.duration)
        document.querySelector(".songtime").innerHTML = `${formatTime(currentSong.currentTime)}/${formatTime(currentSong.duration)}`
        //to move the circle in seekbar
        document.querySelector(".circle").style.left = currentSong.currentTime / currentSong.duration * 100 + "%"
    })
    //add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
        document.querySelector(".circle").style.left = percent + "%"
        currentSong.currentTime = ((currentSong.duration) * percent) / 100


    })
    //add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })
    //add event listener for closing hamburger

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%"
    })

    //add an event listener to previous and next
    prev.addEventListener("click", () => {
        currentSong.pause()
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        // console.log(songs)
        if ((index - 1) >= 0) {
            playmusic(songs[index - 1])
        }
        else {
            playmusic(songs[0])
        }
    })

    nexts.addEventListener("click", () => {
        currentSong.pause()
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        // console.log(songs)
        if ((index + 1) <= songs.length - 1) {
            playmusic(songs[index + 1])
        }
        else {
            playmusic(songs[0])
        }

    })
    //ADD AN EVENT LISTENER TO VOLUME
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        console.log(e.target.value)
        currentSong.volume = parseInt(e.target.value) / 100
        if (currentSong.volume > 0) {
            document.querySelector(".volume > img").src = document.querySelector(".volume > img").src.replace("mute.svg", "volume.svg")
        }

    })
    //another way to do this through id's
    // ranges.addEventListener('input', () => {
    // currentSong.volume = ranges.value/100
    // })

    //add an event listener to mute volume
    document.querySelector(".volume > img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg")
            currentSong.volume = 0
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0
        }
        else {
            e.target.src = e.target.src.replace("mute.svg", "volume.svg")
            currentSong.volume = 0.1
            document.querySelector(".range").getElementsByTagName("input")[0].value = currentSong.volume

        }
    })


}

main()