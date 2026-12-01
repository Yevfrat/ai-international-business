// Logos and photos are loaded from Wikimedia Commons. Logos are trademarks of their owners.
(() => {
  const C = 'https://upload.wikimedia.org/wikipedia/commons/';
  const T = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';

  window.LOGOS = {
    microsoft: ['Microsoft', C + '9/96/Microsoft_logo_%282012%29.svg'],
    meta: ['Meta', C + '7/7b/Meta_Platforms_Inc._logo.svg'],
    google: ['Google', C + '2/2f/Google_2015_logo.svg'],
    openai: ['OpenAI', C + 'a/af/OpenAI_logo_2025_%28wordmark%29.svg'],
    anthropic: ['Anthropic', C + '7/78/Anthropic_logo.svg'],
    amazon: ['Amazon', C + 'a/a9/Amazon_logo.svg'],
    nvidia: ['NVIDIA', C + '2/21/Nvidia_logo.svg'],
    ibm: ['IBM', C + '5/51/IBM_logo.svg'],
    deepseek: ['DeepSeek', C + 'e/ec/DeepSeek_logo.svg'],
    mistral: ['Mistral AI', C + 'e/e6/Mistral_AI_logo_%282025%E2%80%93%29.svg'],
    tsmc: ['TSMC', C + 'd/df/TSMC_wordmark.svg'],
    klarna: ['Klarna', C + '4/40/Klarna_Payment_Badge.svg'],
    uber: ['Uber', C + '5/58/Uber_logo_2018.svg'],
    ups: ['UPS', C + '6/6b/United_Parcel_Service_logo_2014.svg'],
    dhl: ['DHL', C + 'a/ac/DHL_Logo.svg'],
    maersk: ['Maersk', C + 'e/e6/Maersk_Group_Logo.svg'],
    mastercard: ['Mastercard', C + '2/2a/Mastercard-logo.svg'],
    walmart: ['Walmart', C + 'b/b1/Walmart_logo_%282008%29.svg'],
    ebay: ['eBay', C + '1/1b/EBay_logo.svg'],
    github: ['GitHub', C + '2/29/GitHub_logo_2013.svg'],
    harvard: ['Harvard University', C + '0/0c/Harvard_University_shield.svg'],
    hbr: ['Harvard Business Review', C + 'c/c5/Harvard_Business_Review_wordmark.svg'],
    stanford: ['Stanford University', C + 'a/a9/Stanford_wordmark_%282012%29.svg'],
    gartner: ['Gartner', C + '9/98/Gartner_logo.svg'],
    wto: ['World Trade Organization', C + 'f/f5/World_Trade_Organization_%28logo_and_wordmark%29.svg'],
    imf: ['IMF', C + '3/3e/IMF-Seal_ENG_RGB.svg'],
    ilo: ['ILO', C + '8/85/ILO_logo.svg'],
    wef: ['World Economic Forum', C + 'b/b6/World_Economic_Forum_logo.svg'],
    mckinsey: ['McKinsey', C + 'e/e2/McKinsey_and_Company_Logo_1.svg'],
    iea: ['International Energy Agency', C + 'f/ff/International_Energy_Agency_logo.svg'],
    pew: ['Pew Research Center', C + '1/1b/Pew_Research_Center.svg'],
    reuters: ['Reuters', C + '8/8d/Reuters_Logo.svg'],
    osram: ['Osram', C + '6/63/Osram_Logo.svg'],
    philips: ['Philips', C + '5/52/Philips_logo_new.svg'],
    ge: ['General Electric', C + 'f/ff/General_Electric_logo.svg'],
    eu: ['European Union', C + 'b/b7/Flag_of_Europe.svg'],
    uz: ['Uzbekistan', C + '8/84/Flag_of_Uzbekistan.svg'],
    cba: ['Commonwealth Bank', null],
    apple: ['Apple', C + 'f/fa/Apple_logo_black.svg'],
    samsung: ['Samsung', C + 'b/b4/Samsung_wordmark.svg'],
    it: ['Italy', C + '0/03/Flag_of_Italy.svg'],
    fr: ['France', C + 'c/c3/Flag_of_France.svg'],
    usa: ['United States', C + 'a/a4/Flag_of_the_United_States.svg']
  };

  // [image, description, author, licence, Commons file name]
  window.PHOTOS = {
    datacenter: [T + 'b/b3/Datacenter_Server_Racks_%2822370909788%29.jpg/960px-Datacenter_Server_Racks_%2822370909788%29.jpg', 'Server racks in a data centre', 'Carl Lender', 'CC BY 2.0', 'Datacenter_Server_Racks_(22370909788).jpg'],
    port: [T + '5/52/Aerial_photograph_of_the_Port_of_Miami_Container_Port.jpg/960px-Aerial_photograph_of_the_Port_of_Miami_Container_Port.jpg', 'Container port, Miami', 'James R. Tourtellotte', 'Public domain', 'Aerial_photograph_of_the_Port_of_Miami_Container_Port.jpg'],
    maersk: [T + 'c/c8/MAERSK_HANOI_Container_Ship_%28Port_Koper_SIKOP%2C_2023%29.jpg/960px-MAERSK_HANOI_Container_Ship_%28Port_Koper_SIKOP%2C_2023%29.jpg', 'Maersk container ship', 'Petar Milošević', 'CC BY-SA 4.0', 'MAERSK_HANOI_Container_Ship_(Port_Koper_SIKOP,_2023).jpg'],
    ups: [T + '6/6d/UPS_truck_at_Arlington_Texas_facility.jpg/960px-UPS_truck_at_Arlington_Texas_facility.jpg', 'UPS truck, Texas', 'U.S. Department of Agriculture', 'Public domain', 'UPS_truck_at_Arlington_Texas_facility.jpg'],
    walmart: [T + 'f/fe/Walmart_Erie%2C_PA.jpg/960px-Walmart_Erie%2C_PA.jpg', 'Walmart store', 'Glenn Samonte', 'CC BY 2.0', 'Walmart_Erie,_PA.jpg'],
    meta: [T + '4/43/Meta_Headquarters_Sign.jpg/960px-Meta_Headquarters_Sign.jpg', 'Meta headquarters sign', 'Nokia621', 'CC BY-SA 4.0', 'Meta_Headquarters_Sign.jpg'],
    microsoft: [T + '2/27/Microsoft_sign_closeup.jpg/960px-Microsoft_sign_closeup.jpg', 'Microsoft sign', 'Wikimedia Commons contributor', 'Public domain', 'Microsoft_sign_closeup.jpg'],
    baker: [T + '5/5e/Baker_Library%2C_Harvard_Business_School%2C_Allston_MA.jpg/960px-Baker_Library%2C_Harvard_Business_School%2C_Allston_MA.jpg', 'Harvard Business School, Baker Library', 'John Phelan', 'CC BY 3.0', 'Baker_Library,_Harvard_Business_School,_Allston_MA.jpg'],
    centennial: [T + 'a/a1/Livermore_Centennial_Light_Bulb.jpg/960px-Livermore_Centennial_Light_Bulb.jpg', 'Centennial Light, Livermore', 'LPS.1', 'CC0', 'Livermore_Centennial_Light_Bulb.jpg'],
    edison: [C + '2/27/Edison_carbon_filament_light_bulb_%28cropped%29.jpg', 'Edison carbon-filament bulb', 'Joseph E. Hinds', 'Public domain', 'Edison_carbon_filament_light_bulb_(cropped).jpg'],
    led: [T + '7/76/LED_bulbs.jpg/960px-LED_bulbs.jpg', 'Modern LED bulbs', 'Geoffrey Landis', 'CC BY 3.0', 'LED_bulbs.jpg'],
    iphone: [T + 'a/ae/IPhone_6_display_removed_1.jpg/960px-IPhone_6_display_removed_1.jpg', 'Inside an iPhone 6', 'Johannes Maximilian', 'CC BY-SA 4.0', 'IPhone_6_display_removed_1.jpg'],
    applestore: [T + '0/0c/Apple_store_fifth_avenue.jpg/960px-Apple_store_fifth_avenue.jpg', 'Apple Store, Fifth Avenue', 'Ed Uthman, MD', 'CC BY-SA 2.5', 'Apple_store_fifth_avenue.jpg']
  };

  // A logo on a white chip; the company name is shown if the image cannot load.
  window.logoElement = key => {
    const [name, url] = window.LOGOS[key] || [key, null];
    const chip = document.createElement('span');
    chip.className = 'logo logo-' + key;
    chip.title = name;
    const fallback = () => { chip.textContent = name; chip.classList.add('text'); };
    if (!url) { fallback(); return chip; }
    const img = new Image();
    img.alt = name;
    img.onerror = fallback;
    img.src = url;
    chip.append(img);
    return chip;
  };

  document.querySelectorAll('[data-logo]').forEach(el => el.replaceWith(window.logoElement(el.dataset.logo)));

  document.querySelectorAll('figure[data-photo]').forEach(fig => {
    const [url, alt, author, licence] = window.PHOTOS[fig.dataset.photo];
    const img = new Image();
    img.alt = alt;
    img.onerror = () => fig.classList.add('missing');
    img.src = url;
    const cap = document.createElement('figcaption');
    cap.innerHTML = `<b>${alt}</b><small>${author} · ${licence}</small>`;
    fig.append(img, cap);
  });

  const credits = document.getElementById('credits');
  if (credits) credits.innerHTML = Object.values(window.PHOTOS).map(([, alt, author, licence, file]) =>
    `<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}" target="_blank" rel="noopener">${alt}</a> — ${author}, ${licence}</li>`).join('');
})();
