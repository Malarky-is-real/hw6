    while(document.getElementsByClassName('jsOff').length > 0){
        document.getElementsByClassName('jsOff')[0].classList.replace('jsOff','jsOn')
    }
    const digimonList = [
    'Terriermon',
    'Turuiemon',
    'Mephistomon',
    'Gargomon',
    'Cherubimon (Vice)'
    ]
    const digimonCache = {}
    const STORAGE_KEY = 'digiShowcaseLang'

    customElements.define('digimon-showcase', class extends HTMLElement {
    constructor() {
        super()
    }

    static observedAttributes = ['currentmon', 'desclang']

    connectedCallback() {
        const savedLang = localStorage.getItem(STORAGE_KEY) || 'US'

        const digiDiv = document.createElement('div')
        digiDiv.setAttribute('class', 'individualFigure digiWidgetCard')

        const digiNameHeader = document.createElement('h3')
        digiNameHeader.textContent = 'Loading...'

        const digiImage = document.createElement('img')
        digiImage.alt = 'Digimon artwork'

        const digiLevel = document.createElement('p')
        digiLevel.textContent = 'Level: ...'

        const digiAttribute = document.createElement('p')
        digiAttribute.textContent = 'Attribute: ...'

        const digiDesc = document.createElement('p')
        digiDesc.textContent = 'Description: ...'

        const statusLive = document.createElement('p')
        statusLive.setAttribute('role', 'status')
        statusLive.setAttribute('aria-live', 'polite')
        statusLive.className = 'digiFeedback'

        const retryBtn = document.createElement('button')
        retryBtn.type = 'button'
        retryBtn.textContent = 'Retry'
        retryBtn.className = 'digiRetryBtn'
        retryBtn.hidden = true
        retryBtn.addEventListener('click', () => {
        const currIdx = Number(this.getAttribute('currentmon')) || 0
        renderDigimon(this, currIdx)
        })

        const monChanger = document.createElement('button')
        monChanger.type = 'button'
        monChanger.textContent = 'Next Digimon'
        monChanger.setAttribute('id', 'monChanger')
        monChanger.addEventListener('click', () => {
        const currIdx = Number(this.getAttribute('currentmon')) || 0
        this.setAttribute('currentmon', String((currIdx + 1) % digimonList.length))
        })

        const digiStatus = document.createElement('span')
        digiStatus.textContent = `Digimon: 1/${digimonList.length}`

        digiDiv.append(
        digiNameHeader,
        digiImage,
        digiLevel,
        digiAttribute,
        digiDesc,
        statusLive,
        retryBtn,
        monChanger,
        digiStatus
        )

        this.appendChild(digiDiv)
        this.append(document.createElement('br'))

        // Restore saved preference before initial render
        this.setAttribute('desclang', savedLang)
        this.setAttribute('currentmon', '0')
    }

    async attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue) return

        const currIdx = Number(this.getAttribute('currentmon')) || 0
        const targetName = digimonList[currIdx]

        if (name === 'desclang' && oldValue !== null) {
        try {
            const data = await getDigimonData(targetName)
            if (data) {
            const paragraphs = this.querySelectorAll('p')
            paragraphs[2].textContent =
                'Description: ' + getDescriptionByLang(data, newValue)
            }
        } catch {
            // Handled on next fetch/retry
        }
        } else if (name === 'currentmon') {
        await renderDigimon(this, currIdx)
        }
    }
    })

    async function getDigimonData(name) {
    if (digimonCache[name]) {
        return digimonCache[name]
    }

    const response = await fetch(
        `https://digi-api.com/api/v1/digimon/${encodeURIComponent(name.toLowerCase())}`
    )
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    digimonCache[name] = data
    return data
    }

    function getDescriptionByLang(data, langCode) {
    const descriptions = data.descriptions || []
    const targetLang = langCode === 'US' ? 'en_us' : 'jap'

    const match = descriptions.find(
        (entry) => entry.language && entry.language.toLowerCase() === targetLang
    )

    if (match) return match.description
    if (descriptions.length > 0) return descriptions[0].description
    return 'No description available.'
    }

    async function renderDigimon(digiShowcaser, currIdx) {
    const targetName = digimonList[currIdx]
    const digiNameHeader = digiShowcaser.querySelector('h3')
    const digiImg = digiShowcaser.querySelector('img')
    const paragraphs = digiShowcaser.querySelectorAll('p')
    const statusLive = digiShowcaser.querySelector('.digiFeedback')
    const retryBtn = digiShowcaser.querySelector('.digiRetryBtn')
    const digiStatus = digiShowcaser.querySelector('span')

    // Loading state
    digiNameHeader.textContent = `Loading ${targetName}...`
    statusLive.textContent = 'Fetching data from Digimon API...'
    retryBtn.hidden = true

    try {
        const data = await getDigimonData(targetName)
        const lang = digiShowcaser.getAttribute('desclang') || 'US'

        digiNameHeader.textContent = data.name || targetName
        digiImg.src = data.images?.[0]?.href || ''
        digiImg.alt = `Official artwork of ${data.name || targetName}`
        digiImg.hidden = false

        paragraphs[0].textContent =
        'Level: ' + (data.levels?.[0]?.level || 'Unknown')
        paragraphs[1].textContent =
        'Attribute: ' + (data.attributes?.[0]?.attribute || 'Unknown')
        paragraphs[2].textContent =
        'Description: ' + getDescriptionByLang(data, lang)

        statusLive.textContent = ''
        digiStatus.textContent = `Digimon: ${currIdx + 1}/${digimonList.length}`
    } catch (err) {
        console.error('Digimon API request failed:', err)
        digiNameHeader.textContent = targetName
        digiImg.hidden = true
        paragraphs[0].textContent = 'Level: Unavailable'
        paragraphs[1].textContent = 'Attribute: Unavailable'
        paragraphs[2].textContent =
        'Description: Could not reach the Digimon API. Check your connection and try again.'
        statusLive.textContent = 'Request failed.'
        retryBtn.hidden = false
    }
    }

    // Surrounding page control + localStorage persistence
    const langSwitcher = document.querySelector('#langSwitcher')
    if (langSwitcher) {
    const initialLang = localStorage.getItem(STORAGE_KEY) || 'US'
    langSwitcher.textContent = initialLang === 'US' ? 'US -> JPN' : 'JPN -> US'

    langSwitcher.addEventListener('click', (e) => {
        e.preventDefault()
        const digiShowcaser = document.querySelector('digimon-showcase')
        if (!digiShowcaser) return

        const currentLang = digiShowcaser.getAttribute('desclang') || 'US'
        const nextLang = currentLang === 'US' ? 'JPN' : 'US'

        localStorage.setItem(STORAGE_KEY, nextLang)
        digiShowcaser.setAttribute('desclang', nextLang)
        langSwitcher.textContent = nextLang === 'US' ? 'US -> JPN' : 'JPN -> US'
    })
    }

/*


function getPref(){
    let showBreed = null
    try{
        showBreed = localStorage.getItem('showBreed')
    }
    catch{
        console.warn('Unable to read preference from local storage')

    }
    if(showBreed == 'true' || showBreed == 'false')
    {
        return showBreed
    }
    return 'false'
}



/*


customElements.define('dog-ceo', class extends HTMLElement{
    constructor(){
        super()
    }
    static observedAttributes = ['breed', 'showbreed']

    connectedCallback(){

        
        const dogImg = document.createElement('img')
        dogImg.src = '/'
        
        const heading = document.createElement('h3')
        heading.textContent = 'CUTE DOGS FOR YOU!'
        const dogBreedPara = document.createElement('p')
        dogBreedPara.textContent = 'aaaa'
        dogBreedPara.setAttribute('class', 'jsOff')

        const changeImg = document.createElement('button')
        changeImg.type = 'button'
        changeImg.setAttribute('id', 'changeImg')
        changeImg.textContent = 'Surprise me with a dog'

        const loadStatus = document.createElement('span')
        loadStatus.role = 'status'
        const tempBreak = document.createElement('br')
        this.appendChild(heading)
        this.appendChild(dogImg)
        this.appendChild(document.createElement('br'))

        this.appendChild(dogBreedPara)
        this.append(changeImg)
        this.appendChild(document.createElement('br'))
        this.appendChild(loadStatus)
        loadStatus.textContent = 'Loading'
        const breed = updateImage(dogImg, loadStatus)
        
        this.setAttribute('showbreed', getPref())

    }


    attributeChangedCallback(name, oldValue, newValue) {
        if(name === 'showbreed'){
            console.log(this.querySelector('p').getAttribute('class') + 'aaaa')
            console.log(this.getAttribute('showbreed') + 'showedbreed')
            if(this.getAttribute('showbreed') === 'true'){
                this.querySelector('p').setAttribute('class', 'jsOn')
                console.log(this.parentElement.parentElement.querySelector('#breedShower'))
                this.parentElement.parentElement.querySelector('#breedShower').textContent = 'Hide Breed'
            
            }
            else{
            
                this.querySelector('p').setAttribute('class', 'jsOff')
                this.parentElement.parentElement.querySelector('#breedShower').textContent = 'Show Breed'
            }
            try{
                localStorage.setItem('showBreed', newValue)
            }
            catch{
                console.error("Unable to save")
            }
            

        }
        if(name === 'breed'){
            this.querySelector('p').textContent = newValue

        }

    }



}) 

const changeImgButton = document.querySelector('#changeImg')
changeImgButton.addEventListener('click',() =>{
    const status = changeImgButton.parentElement.querySelector('span')
    const img = changeImgButton.parentElement.querySelector('img')
    status.textContent = 'Loading'
    
    updateImage(img, status)
})



const showBreedbutton = document.querySelector('#breedShower')
showBreedbutton.addEventListener('click', () =>{
    let canShow = "true" === document.querySelector('dog-ceo').getAttribute('showbreed')
    console.log(!canShow)
    document.querySelector('dog-ceo').setAttribute('showbreed', !canShow)
    canShow = document.querySelector('dog-ceo').getAttribute('showbreed')
    console.log(canShow)

    

})

async function updateImage(imgHolder, status) {
    
    // Run these steps in order. If one throws an error, jump to catch.
    try {
      
      // Send a GET request for sample.json in the same folder as this page.
      // Wait for the server to return a response before continuing.
      const response = await fetch("https://dog.ceo/api/breeds/image/random")

      // Even an HTTP error such as 404 returns a response. Check its status.
      if (!response.ok) {
        status.textContent = 'Error: ' + response.status
        // Stop here and pass the status code to the catch block.
        throw new Error(`HTTP status ${response.status}`)
      }

      // Read the response body and parse the JSON into a JavaScript value.
      const data = await response.json()
      status.textContent = 'Reading Data'
      // Check that message contains text. The ?. lets us check safely
      // even if the parsed response is null.
      if (typeof data?.message !== "string") {
        status.textContent = 'Error: Expected a message in the response.'
        // Send an unexpected response to the same error handler.
        throw new Error("Expected a message in the response.")
      }
      if(new URL(data.message).protocol !== "https:"){
        throw new Error('Invalid Url')
      }
      
      // The response passed both checks. Show the message in the Console.
      console.log(data.message)
      imgHolder.src = data.message
      status.textContent = 'Success'
      const breed = data.message.split('/')
      console.log(breed)
      imgHolder.parentElement.setAttribute('breed', breed[4])
      imgHolder.alt = breed[4]
    } catch (error) {
      
      // Report the failure and its cause, such as a network error or invalid JSON.
      status.textContent = "Could not load the message. " + error
      console.error("Could not load the message.", error)
    }
  }

  */