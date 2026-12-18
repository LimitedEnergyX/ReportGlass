/* ReportGlass - offline MRI & CT slice viewer, zero external resources. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const PALETTES = {
    blueamber: { label: "Soft Blue-Amber", stops: [[0, [4, 8, 16]], [0.25, [18, 48, 78]], [0.5, [46, 110, 128]], [0.72, [150, 132, 78]], [0.88, [214, 176, 96]], [1, [246, 230, 190]]] },
    slate:     { label: "Cool Slate",      stops: [[0, [8, 10, 14]], [0.4, [48, 64, 82]], [0.75, [140, 164, 184]], [1, [226, 234, 240]]] },
    bone:      { label: "Muted Bone",      stops: [[0, [12, 10, 8]], [0.45, [92, 82, 68]], [0.8, [196, 180, 150]], [1, [242, 234, 214]]] },
    sepia:     { label: "Warm Sepia",      stops: [[0, [16, 10, 6]], [0.4, [92, 58, 32]], [0.75, [176, 124, 72]], [1, [236, 206, 160]]] },
  };
  // Scientific / official palettes: full 256-entry sRGB LUTs.
  // cividis: published color-vision-safe blue-to-yellow palette.
  // batlow: scientific blue-to-pink tissue palette.
  // inferno: dark-to-bright heat palette.
  // hotiron / hotmetalblue: standard hot-iron and hot-metal-blue palettes (256 x 8-bit).
  const PALETTE_LUTS = {
    cividis: [0,34,78,0,35,79,0,36,81,0,37,83,0,37,84,0,38,86,0,39,88,0,40,89,0,40,91,0,41,93,0,42,95,0,42,97,0,43,98,0,44,100,0,44,102,0,45,104,0,46,106,0,46,108,0,47,109,0,48,111,0,48,112,0,49,112,0,49,113,1,50,113,5,51,113,8,51,112,12,52,112,15,53,112,18,53,112,20,54,112,22,55,112,24,55,111,26,56,111,28,57,111,30,58,111,32,58,111,33,59,110,35,60,110,36,60,110,38,61,110,39,62,110,41,63,110,42,63,109,43,64,109,45,65,109,46,65,109,47,66,109,49,67,109,50,67,109,51,68,109,52,69,108,53,69,108,54,70,108,56,71,108,57,72,108,58,72,108,59,73,108,60,74,108,61,74,108,62,75,108,63,76,108,64,76,108,65,77,108,66,78,108,67,78,108,68,79,108,69,80,108,70,81,108,71,81,108,72,82,108,73,83,108,74,83,108,75,84,108,76,85,108,77,85,108,78,86,108,79,87,108,80,87,108,81,88,109,82,89,109,83,90,109,84,90,109,85,91,109,85,92,109,86,92,109,87,93,109,88,94,109,89,94,110,90,95,110,91,96,110,92,97,110,93,97,110,94,98,110,94,99,111,95,99,111,96,100,111,97,101,111,98,101,111,99,102,112,100,103,112,101,104,112,101,104,112,102,105,112,103,106,113,104,106,113,105,107,113,106,108,113,107,109,114,108,109,114,108,110,114,109,111,114,110,111,115,111,112,115,112,113,115,113,114,116,114,114,116,114,115,116,115,116,117,116,116,117,117,117,117,118,118,118,119,119,118,119,119,119,120,120,119,121,121,119,122,122,120,123,122,120,124,123,120,125,124,120,126,124,120,126,125,120,127,126,120,128,127,120,129,127,120,130,128,121,131,129,121,132,130,121,133,130,121,134,131,121,135,132,120,136,133,120,137,133,120,138,134,120,139,135,120,140,136,120,141,136,120,142,137,120,143,138,120,144,139,120,145,139,120,146,140,120,146,141,120,147,142,120,148,142,119,149,143,119,150,144,119,151,145,119,152,146,119,153,146,119,154,147,118,155,148,118,156,149,118,157,149,118,158,150,118,159,151,117,160,152,117,161,153,117,162,153,117,163,154,116,164,155,116,165,156,116,166,156,116,167,157,115,168,158,115,169,159,115,170,160,115,171,160,114,172,161,114,173,162,114,174,163,113,175,164,113,176,165,113,177,165,112,179,166,112,180,167,111,181,168,111,182,169,111,183,169,110,184,170,110,185,171,109,186,172,109,187,173,109,188,174,108,189,174,108,190,175,107,191,176,107,192,177,106,193,178,106,194,179,105,195,179,105,196,180,104,197,181,104,198,182,103,199,183,103,200,184,102,201,185,101,203,185,101,204,186,100,205,187,99,206,188,99,207,189,98,208,190,98,209,191,97,210,192,96,211,192,95,212,193,95,213,194,94,214,195,93,215,196,92,217,197,92,218,198,91,219,199,90,220,200,89,221,200,88,222,201,88,223,202,87,224,203,86,225,204,85,226,205,84,228,206,83,229,207,82,230,208,81,231,209,80,232,210,79,233,211,78,234,211,76,235,212,75,237,213,74,238,214,73,239,215,72,240,216,70,241,217,69,242,218,68,243,219,66,245,220,65,246,221,63,247,222,62,248,223,60,249,224,58,251,225,56,252,226,54,253,227,52,254,228,52,254,229,53,254,230,54,254,232,56],
    batlow: [1,25,89,2,27,89,3,28,90,4,30,90,5,31,90,6,33,91,7,34,91,7,36,91,8,37,91,9,39,92,10,40,92,10,42,92,11,43,92,11,45,93,12,46,93,12,47,93,13,49,93,13,50,94,13,51,94,14,53,94,14,54,94,14,55,94,15,56,95,15,57,95,15,59,95,15,60,95,16,61,95,16,62,95,16,63,96,16,64,96,17,65,96,17,66,96,17,67,96,17,68,96,18,69,97,18,70,97,18,71,97,18,72,97,19,73,97,19,74,97,19,75,97,20,76,98,20,77,98,20,78,98,21,79,98,21,79,98,22,80,98,22,81,98,23,82,98,23,83,98,24,84,98,24,85,98,25,86,98,25,87,98,26,87,98,27,88,98,27,89,98,28,90,98,29,91,98,30,92,98,30,93,98,31,93,97,32,94,97,33,95,97,34,96,97,35,96,96,36,97,96,37,98,96,38,99,95,39,99,95,40,100,95,42,101,94,43,101,94,44,102,93,45,103,93,47,103,92,48,104,92,49,105,91,51,105,90,52,106,90,53,106,89,55,107,88,56,108,88,58,108,87,59,109,86,60,109,86,62,110,85,63,110,84,65,111,83,66,111,82,68,112,82,69,112,81,71,113,80,72,113,79,74,114,78,76,114,77,77,115,77,79,115,76,80,116,75,82,116,74,83,117,73,85,117,72,87,118,71,88,118,70,90,119,69,91,119,69,93,120,68,95,120,67,96,121,66,98,121,65,99,122,64,101,122,63,103,123,62,104,123,62,106,123,61,108,124,60,109,124,59,111,125,58,113,125,57,115,126,56,116,126,56,118,127,55,120,127,54,121,128,53,123,128,52,125,129,52,127,129,51,129,130,50,130,130,49,132,131,49,134,131,48,136,132,47,138,132,47,140,133,46,142,133,46,143,134,45,145,134,45,147,135,44,149,135,44,151,136,44,153,136,44,155,137,43,157,137,43,159,137,43,161,138,43,163,138,44,165,139,44,167,139,44,169,140,44,171,140,45,173,140,45,175,141,46,177,141,47,179,142,47,181,142,48,183,142,49,185,143,50,187,143,51,189,143,52,190,144,53,192,144,54,194,144,55,196,145,56,198,145,58,200,145,59,202,146,60,203,146,62,205,146,63,207,147,64,209,147,66,210,147,67,212,148,69,214,148,70,216,148,72,217,149,74,219,149,75,221,149,77,222,150,79,224,150,81,225,151,82,227,151,84,228,151,86,230,152,88,231,152,90,233,153,92,234,153,94,235,154,96,237,154,98,238,155,100,239,155,103,240,156,105,241,157,107,242,157,109,243,158,112,244,159,114,245,159,116,246,160,119,247,161,121,248,161,123,248,162,126,249,163,128,249,163,130,250,164,133,250,165,135,251,166,137,251,166,140,252,167,142,252,168,144,252,169,147,252,169,149,253,170,151,253,171,154,253,172,156,253,172,158,253,173,160,253,174,162,253,175,165,253,175,167,253,176,169,253,177,171,253,178,173,253,178,175,253,179,177,253,180,180,253,180,182,253,181,184,253,182,186,253,183,188,253,183,190,253,184,192,253,185,194,253,186,196,253,186,199,253,187,201,253,188,203,253,188,205,252,189,207,252,190,209,252,191,211,252,191,214,252,192,216,252,193,218,252,194,220,252,195,223,252,195,225,252,196,227,252,197,229,251,198,232,251,198,234,251,199,236,251,200,239,251,201,241,251,202,243,251,202,246,250,203,248,250,204,250],
    inferno: [0,0,4,1,0,5,1,1,6,1,1,8,2,1,10,2,2,12,2,2,14,3,2,16,4,3,18,4,3,20,5,4,23,6,4,25,7,5,27,8,5,29,9,6,31,10,7,34,11,7,36,12,8,38,13,8,41,14,9,43,16,9,45,17,10,48,18,10,50,20,11,52,21,11,55,22,11,57,24,12,60,25,12,62,27,12,65,28,12,67,30,12,69,31,12,72,33,12,74,35,12,76,36,12,79,38,12,81,40,11,83,41,11,85,43,11,87,45,11,89,47,10,91,49,10,92,50,10,94,52,10,95,54,9,97,56,9,98,57,9,99,59,9,100,61,9,101,62,9,102,64,10,103,66,10,104,68,10,104,69,10,105,71,11,106,73,11,106,74,12,107,76,12,107,77,13,108,79,13,108,81,14,108,82,14,109,84,15,109,85,15,109,87,16,110,89,16,110,90,17,110,92,18,110,93,18,110,95,19,110,97,19,110,98,20,110,100,21,110,101,21,110,103,22,110,105,22,110,106,23,110,108,24,110,109,24,110,111,25,110,113,25,110,114,26,110,116,26,110,117,27,110,119,28,109,120,28,109,122,29,109,124,29,109,125,30,109,127,30,108,128,31,108,130,32,108,132,32,107,133,33,107,135,33,107,136,34,106,138,34,106,140,35,105,141,35,105,143,36,105,144,37,104,146,37,104,147,38,103,149,38,103,151,39,102,152,39,102,154,40,101,155,41,100,157,41,100,159,42,99,160,42,99,162,43,98,163,44,97,165,44,96,166,45,96,168,46,95,169,46,94,171,47,94,173,48,93,174,48,92,176,49,91,177,50,90,179,50,90,180,51,89,182,52,88,183,53,87,185,53,86,186,54,85,188,55,84,189,56,83,191,57,82,192,58,81,193,58,80,195,59,79,196,60,78,198,61,77,199,62,76,200,63,75,202,64,74,203,65,73,204,66,72,206,67,71,207,68,70,208,69,69,210,70,68,211,71,67,212,72,66,213,74,65,215,75,63,216,76,62,217,77,61,218,78,60,219,80,59,221,81,58,222,82,56,223,83,55,224,85,54,225,86,53,226,87,52,227,89,51,228,90,49,229,92,48,230,93,47,231,94,46,232,96,45,233,97,43,234,99,42,235,100,41,235,102,40,236,103,38,237,105,37,238,106,36,239,108,35,239,110,33,240,111,32,241,113,31,241,115,29,242,116,28,243,118,27,243,120,25,244,121,24,245,123,23,245,125,21,246,126,20,246,128,19,247,130,18,247,132,16,248,133,15,248,135,14,248,137,12,249,139,11,249,140,10,249,142,9,250,144,8,250,146,7,250,148,7,251,150,6,251,151,6,251,153,6,251,155,6,251,157,7,252,159,7,252,161,8,252,163,9,252,165,10,252,166,12,252,168,13,252,170,15,252,172,17,252,174,18,252,176,20,252,178,22,252,180,24,251,182,26,251,184,29,251,186,31,251,188,33,251,190,35,250,192,38,250,194,40,250,196,42,250,198,45,249,199,47,249,201,50,249,203,53,248,205,55,248,207,58,247,209,61,247,211,64,246,213,67,246,215,70,245,217,73,245,219,76,244,221,79,244,223,83,244,225,86,243,227,90,243,229,93,242,230,97,242,232,101,242,234,105,241,236,109,241,237,113,241,239,117,241,241,121,242,242,125,242,244,130,243,245,134,243,246,138,244,248,142,245,249,146,246,250,150,248,251,154,249,252,157,250,253,161,252,255,164],
    hotiron: [0,0,0,2,0,0,4,0,0,6,0,0,8,0,0,10,0,0,12,0,0,14,0,0,16,0,0,18,0,0,20,0,0,22,0,0,24,0,0,26,0,0,28,0,0,30,0,0,32,0,0,34,0,0,36,0,0,38,0,0,40,0,0,42,0,0,44,0,0,46,0,0,48,0,0,50,0,0,52,0,0,54,0,0,56,0,0,58,0,0,60,0,0,62,0,0,64,0,0,66,0,0,68,0,0,70,0,0,72,0,0,74,0,0,76,0,0,78,0,0,80,0,0,82,0,0,84,0,0,86,0,0,88,0,0,90,0,0,92,0,0,94,0,0,96,0,0,98,0,0,100,0,0,102,0,0,104,0,0,106,0,0,108,0,0,110,0,0,112,0,0,114,0,0,116,0,0,118,0,0,120,0,0,122,0,0,124,0,0,126,0,0,128,0,0,130,0,0,132,0,0,134,0,0,136,0,0,138,0,0,140,0,0,142,0,0,144,0,0,146,0,0,148,0,0,150,0,0,152,0,0,154,0,0,156,0,0,158,0,0,160,0,0,162,0,0,164,0,0,166,0,0,168,0,0,170,0,0,172,0,0,174,0,0,176,0,0,178,0,0,180,0,0,182,0,0,184,0,0,186,0,0,188,0,0,190,0,0,192,0,0,194,0,0,196,0,0,198,0,0,200,0,0,202,0,0,204,0,0,206,0,0,208,0,0,210,0,0,212,0,0,214,0,0,216,0,0,218,0,0,220,0,0,222,0,0,224,0,0,226,0,0,228,0,0,230,0,0,232,0,0,234,0,0,236,0,0,238,0,0,240,0,0,242,0,0,244,0,0,246,0,0,248,0,0,250,0,0,252,0,0,254,0,0,255,0,0,255,2,0,255,4,0,255,6,0,255,8,0,255,10,0,255,12,0,255,14,0,255,16,0,255,18,0,255,20,0,255,22,0,255,24,0,255,26,0,255,28,0,255,30,0,255,32,0,255,34,0,255,36,0,255,38,0,255,40,0,255,42,0,255,44,0,255,46,0,255,48,0,255,50,0,255,52,0,255,54,0,255,56,0,255,58,0,255,60,0,255,62,0,255,64,0,255,66,0,255,68,0,255,70,0,255,72,0,255,74,0,255,76,0,255,78,0,255,80,0,255,82,0,255,84,0,255,86,0,255,88,0,255,90,0,255,92,0,255,94,0,255,96,0,255,98,0,255,100,0,255,102,0,255,104,0,255,106,0,255,108,0,255,110,0,255,112,0,255,114,0,255,116,0,255,118,0,255,120,0,255,122,0,255,124,0,255,126,0,255,128,4,255,130,8,255,132,12,255,134,16,255,136,20,255,138,24,255,140,28,255,142,32,255,144,36,255,146,40,255,148,44,255,150,48,255,152,52,255,154,56,255,156,60,255,158,64,255,160,68,255,162,72,255,164,76,255,166,80,255,168,84,255,170,88,255,172,92,255,174,96,255,176,100,255,178,104,255,180,108,255,182,112,255,184,116,255,186,120,255,188,124,255,190,128,255,192,132,255,194,136,255,196,140,255,198,144,255,200,148,255,202,152,255,204,156,255,206,160,255,208,164,255,210,168,255,212,172,255,214,176,255,216,180,255,218,184,255,220,188,255,222,192,255,224,196,255,226,200,255,228,204,255,230,208,255,232,212,255,234,216,255,236,220,255,238,224,255,240,228,255,242,232,255,244,236,255,246,240,255,248,244,255,250,248,255,252,252,255,255,255],
    hotmetalblue: [0,0,0,0,0,2,0,0,4,0,0,6,0,0,8,0,0,10,0,0,12,0,0,14,0,0,16,0,0,17,0,0,19,0,0,21,0,0,23,0,0,25,0,0,27,0,0,29,0,0,31,0,0,33,0,0,35,0,0,37,0,0,39,0,0,41,0,0,43,0,0,45,0,0,47,0,0,49,0,0,51,0,0,53,0,0,55,0,0,57,0,0,59,0,0,61,0,0,63,0,0,65,0,0,67,0,0,69,0,0,71,0,0,73,0,0,75,0,0,77,0,0,79,0,0,81,0,0,83,0,0,84,0,0,86,0,0,88,0,0,90,0,0,92,0,0,94,0,0,96,0,0,98,0,0,100,0,0,102,0,0,104,0,0,106,0,0,108,0,0,110,0,0,112,0,0,114,0,0,116,0,0,117,0,0,119,0,0,121,0,0,123,0,0,125,0,0,127,0,0,129,0,0,131,0,0,133,0,0,135,0,0,137,0,0,139,0,0,141,0,0,143,0,0,145,0,0,147,0,0,149,0,0,151,0,0,153,0,0,155,0,0,157,0,0,159,0,0,161,0,0,163,0,0,165,0,0,167,3,0,169,6,0,171,9,0,173,12,0,175,15,0,177,18,0,179,21,0,181,24,0,183,26,0,184,29,0,186,32,0,188,35,0,190,38,0,192,41,0,194,44,0,196,47,0,198,50,0,200,52,0,197,55,0,194,57,0,191,59,0,188,62,0,185,64,0,182,66,0,179,69,0,176,71,0,174,74,0,171,76,0,168,78,0,165,81,0,162,83,0,159,85,0,156,88,0,153,90,0,150,93,2,144,96,4,138,99,6,132,102,8,126,105,9,121,108,11,115,111,13,109,114,15,103,116,17,97,119,19,91,122,21,85,125,23,79,128,24,74,131,26,68,134,28,62,137,30,56,140,32,50,143,34,47,146,36,44,149,38,41,152,40,38,155,41,35,158,43,32,161,45,29,164,47,26,166,49,24,169,51,21,172,53,18,175,55,15,178,56,12,181,58,9,184,60,6,187,62,3,190,64,0,194,66,0,198,68,0,201,70,0,205,72,0,209,73,0,213,75,0,217,77,0,221,79,0,224,81,0,228,83,0,232,85,0,236,87,0,240,88,0,244,90,0,247,92,0,251,94,0,255,96,0,255,98,3,255,100,6,255,102,9,255,104,12,255,105,15,255,107,18,255,109,21,255,111,24,255,113,26,255,115,29,255,117,32,255,119,35,255,120,38,255,122,41,255,124,44,255,126,47,255,128,50,255,130,53,255,132,56,255,134,59,255,136,62,255,137,65,255,139,68,255,141,71,255,143,74,255,145,76,255,147,79,255,149,82,255,151,85,255,152,88,255,154,91,255,156,94,255,158,97,255,160,100,255,162,103,255,164,106,255,166,109,255,168,112,255,169,115,255,171,118,255,173,121,255,175,124,255,177,126,255,179,129,255,181,132,255,183,135,255,184,138,255,186,141,255,188,144,255,190,147,255,192,150,255,194,153,255,196,156,255,198,159,255,200,162,255,201,165,255,203,168,255,205,171,255,207,174,255,209,176,255,211,179,255,213,182,255,215,185,255,216,188,255,218,191,255,220,194,255,222,197,255,224,200,255,226,203,255,228,206,255,229,210,255,231,213,255,233,216,255,235,219,255,237,223,255,239,226,255,240,229,255,242,232,255,244,236,255,246,239,255,248,242,255,250,245,255,251,249,255,253,252,255,255,255],
  };
  const PALETTE_LABELS = { cividis: "Blue-Gold (Colorblind-Safe)", batlow: "Ocean-Sand (Tissue)", inferno: "Ember Glow", hotiron: "Thermal Red", hotmetalblue: "Cobalt Glow" };
  // 1-click visual presets: palette, color strength %, clarity, brightness, contrast.
  const VISUAL_PRESETS = {
    sepia:      { palette: "sepia",     color: 80, clarity: "medium", brightness: 0, contrast: 0 },
    spine:      { palette: "blueamber", color: 75, clarity: "medium", brightness: 0, contrast: -11 },
    cividis:    { palette: "cividis",   color: 75, clarity: "medium", brightness: 0, contrast: -5 },
    fluid:      { palette: "inferno",   color: 70, clarity: "light",  brightness: 0, contrast: 0 },
    metalblue:  { palette: "hotmetalblue", color: 70, clarity: "light", brightness: 0, contrast: 0 },
    batlow:     { palette: "batlow",    color: 75, clarity: "medium", brightness: 0, contrast: 0 },
  };
  const CLARITY = { off: null, light: { denoise: 0.25, sharp: 0.35 }, medium: { denoise: 0.35, sharp: 0.8 } };

  const SIGNAL = {
    t2: [[35, "Low signal: dense bone cortex, ligament, or flow void"], [85, "Low-intermediate signal: dense fibrous tissue or muscle"], [155, "Intermediate signal: soft tissue, muscle, or marrow"], [215, "High signal: fluid, fat, or hydrated tissue"], [255, "Very high signal: fluid, CSF, or fat"]],
    t1: [[40, "Low signal: dense bone cortex, ligament, or CSF"], [95, "Low-intermediate signal: ligament, disc material, or fluid border"], [165, "Intermediate signal: soft tissue, muscle, or disc"], [255, "High signal: fat or fatty marrow"]],
    t1fs: [[40, "Low signal: dense bone cortex, suppressed fat, or CSF"], [95, "Low-intermediate signal: muscle, ligament, or suppressed marrow"], [165, "Intermediate signal: soft tissue, muscle, or disc"], [255, "High signal: fluid or non-suppressed tissue"]],
    stir: [[40, "Low signal: suppressed fat or dense bone cortex"], [95, "Low-intermediate signal: muscle, ligament, or suppressed marrow"], [165, "Intermediate signal: soft tissue, muscle, or disc"], [255, "High signal: fluid, CSF, or swelling/edema"]],
    t1post: [[40, "Low signal: dense bone cortex, suppressed fat, or CSF"], [150, "Intermediate signal: non-enhancing soft tissue or muscle"], [255, "High signal: enhancing tissue or fluid"]],
    scout: [[255, "Survey / localizer image: orientation reference only"]],
    mri: [[40, "Low signal: dense tissue or fluid, depending on sequence"], [165, "Intermediate signal: soft tissue"], [255, "High signal: fluid, fat, or other high-signal tissue"]],
  };

  const S = {
    manifest: null, study: null, series: null, idx: 0,
    frames: [], loadToken: 0,
    playing: false, mode: "loop", dir: 1, fps: 2, lastTick: 0, acc: 0,
    layout: "side", single: "enhanced",
    autoPreset: true,
    palette: "sepia", color: 0.80, clarity: "medium",
    brightness: 0, contrast: 0, invert: false,
    zoom: 1, panX: 0, panY: 0,
    hud: true, hudExpanded: false, voiceMode: "both",
    hover: null, // {pane, x, y} client coords
    annotations: null, findings: true, hoverHotspot: null,
    side: "review", reviewFilter: "all", loopFindings: false, padFindings: false, pendingJump: null, reviewItems: [],
    luts: {}, tone: null,
  };

  function buildPalette(stops) {
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let a = stops[0], b = stops[stops.length - 1];
      for (let k = 0; k < stops.length - 1; k++) {
        if (t >= stops[k][0] && t <= stops[k + 1][0]) { a = stops[k]; b = stops[k + 1]; break; }
      }
      const f = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
      for (let c = 0; c < 3; c++) lut[i * 3 + c] = Math.round(a[1][c] + (b[1][c] - a[1][c]) * f);
    }
    return lut;
  }
  for (const k of Object.keys(PALETTES)) S.luts[k] = buildPalette(PALETTES[k].stops);
  for (const k of Object.keys(PALETTE_LUTS)) S.luts[k] = Uint8Array.from(PALETTE_LUTS[k]);
  function paletteLabel(k) { return PALETTES[k] ? PALETTES[k].label : (PALETTE_LABELS[k] || k); }

  function buildTone() {
    const t = new Uint8Array(256);
    const c = Math.max(-99, Math.min(99, S.contrast)) * 2.55;
    const factor = (259 * (c + 255)) / (255 * (259 - c));
    const b = S.brightness * 1.275;
    for (let v = 0; v < 256; v++) {
      let o = factor * (v - 127.5) + 127.5 + b;
      o = Math.max(0, Math.min(255, o));
      if (S.invert) o = 255 - o;
      t[v] = Math.round(o);
    }
    S.tone = t;
  }

  // ---------- data ----------
  async function loadManifest() {
    if (document.querySelector('meta[name="reportglass-standalone"]') || location.protocol === "file:") {
      showWelcome();
      return;
    }
    const res = await fetch("./manifest.json", { cache: "no-store" });
    if (!res.ok) throw new Error("manifest " + res.status);
    const man = await res.json();
    let ann = null;
    try {
      const ares = await fetch("./annotations.json", { cache: "no-store" });
      if (ares.ok) {
        const txt = await ares.text();
        if (txt.trim()) {
          const parsed = JSON.parse(txt);
          if (parsed && typeof parsed === "object" && parsed.studies && typeof parsed.studies === "object") ann = parsed;
        }
      }
    } catch (e) { ann = null; }
    if (S.demo && S.demo.active) {
      S.demo._stashReal(man, ann);
      return;
    }
    S.manifest = man;
    S.annotations = ann;
    renderStudyTabs();
    selectStudy(S.manifest.studies[0].id);
    renderReviewList();
    setSide("review");
    $("emptyMsg").hidden = true;
  }

  // ---------- annotations (annotations.json, optional) ----------
  async function loadAnnotations() {
    try {
      const res = await fetch("./annotations.json", { cache: "no-store" });
      if (!res.ok) { S.annotations = null; return; }
      const txt = await res.text();
      if (!txt.trim()) { S.annotations = null; return; }
      const data = JSON.parse(txt);
      S.annotations = data && typeof data === "object" && data.studies && typeof data.studies === "object" ? data : null;
    } catch (e) {
      S.annotations = null; // missing, empty, or invalid: viewer works without findings
    }
  }
  function annStudy() {
    if (!S.annotations || !S.study) return null;
    const st = S.annotations.studies[S.study.study_id || S.study.id];
    return st && typeof st === "object" ? st : null;
  }
  function annSeries() {
    const st = annStudy();
    if (!st || !S.series || !st.series || typeof st.series !== "object") return null;
    const se = st.series[String(S.series.series_id || S.series.number)];
    return se && typeof se === "object" ? se : null;
  }
  function annSlice(i) {
    const se = annSeries();
    if (!se || !se.slices || typeof se.slices !== "object" || !S.series) return null;
    const sl = S.series.slices[i];
    const bySorted = se.slices[String(i + 1)];
    if (bySorted && typeof bySorted === "object") return bySorted;
    if (sl) { const byInst = se.slices[String(sl.instance)]; if (byInst && typeof byInst === "object") return byInst; }
    return null;
  }
  function isAnatomyMark(h) {
    return !!(h && typeof h === "object" && String(h.kind || "").toLowerCase() === "anatomy");
  }
  function findingHotspots(a) {
    if (!a || !Array.isArray(a.hotspots)) return [];
    return a.hotspots.filter((h) => h && typeof h === "object" && !isAnatomyMark(h));
  }
  function sliceHasAnn(i) {
    const a = annSlice(i);
    return !!(a && (a.title || a.finding || findingHotspots(a).length));
  }
  function hotspotsFor(i) {
    const a = annSlice(i);
    if (!a || !Array.isArray(a.hotspots)) return [];
    return a.hotspots.filter((h) => h && typeof h === "object" && !isAnatomyMark(h) && isFinite(Number(h.x)) && isFinite(Number(h.y)))
      .map((h, k) => ({
        id: h.id != null ? String(h.id) : String(k + 1),
        label: h.label != null ? String(h.label) : "",
        description: h.description != null ? String(h.description) : "",
        source_ref: h.source_ref != null ? String(h.source_ref) : "",
        x: Math.max(0, Math.min(1, Number(h.x))),
        y: Math.max(0, Math.min(1, Number(h.y))),
        radius: isFinite(Number(h.radius)) && Number(h.radius) > 0 ? Math.min(1, Number(h.radius)) : 0.04,
        severity: ["info", "notable", "attention"].includes(h.severity) ? h.severity : "info",
        source: h.source != null ? String(h.source) : "",
      }));
  }

  // Screen orientation verified from the image orientation stored with these studies.
  // Sagittal: image left Anterior, right Posterior, top Superior, bottom Inferior.
  // Coronal: image left Patient Right, right Patient Left, top Superior, bottom Inferior.
  // Axial: image left Patient Right, right Patient Left, top Anterior, bottom Posterior.
  const PLANE_ORIENT = {
    Sagittal: { axes: "Ant\u2194Post / Sup\u2194Inf", edges: "image left Anterior, right Posterior, top Superior, bottom Inferior" },
    Coronal: { axes: "Right\u2194Left / Sup\u2194Inf", edges: "image left Patient Right, right Patient Left, top Superior, bottom Inferior" },
    Axial: { axes: "Right\u2194Left / Ant\u2194Post", edges: "image left Patient Right, right Patient Left, top Anterior, bottom Posterior" },
  };
  function orientationText() {
    if (!S.study || !S.series) return "";
    const sl = S.series.slices[S.idx];
    const plane = (sl && sl.plane) || S.series.plane || "";
    const region = (S.study.name || "").trim();
    const body = S.study.local ? (region || "Study") : (region ? region + " Spine" : "Spine");
    const o = PLANE_ORIENT[plane];
    if (!o) return body + (plane ? " \u00b7 " + plane : "");
    return body + " \u00b7 " + plane + " \u00b7 " + o.axes + " \u00b7 " + o.edges;
  }
  function anatomyFor(i) {
    const a = annSlice(i);
    if (!a) return [];
    const raw = [];
    if (Array.isArray(a.anatomy)) for (const h of a.anatomy) raw.push(h);
    if (Array.isArray(a.hotspots)) for (const h of a.hotspots) if (isAnatomyMark(h)) raw.push(h);
    return raw.filter((h) => h && typeof h === "object" && isFinite(Number(h.x)) && isFinite(Number(h.y)))
      .map((h, k) => ({
        id: h.id != null ? String(h.id) : "anat-" + (k + 1),
        label: h.label != null ? String(h.label) : "",
        description: h.description != null ? String(h.description) : "",
        source_ref: h.source_ref != null ? String(h.source_ref) : "",
        x: Math.max(0, Math.min(1, Number(h.x))),
        y: Math.max(0, Math.min(1, Number(h.y))),
        radius: isFinite(Number(h.radius)) && Number(h.radius) > 0 ? Math.min(1, Number(h.radius)) : 0.04,
        kind: "anatomy",
        source: h.source != null ? String(h.source) : "",
      }));
  }
  function anatomyAt(fr) {
    if (!fr || !S.hoverPoint) return null;
    const px = S.hoverPoint.x / fr.w, py = S.hoverPoint.y / fr.h;
    let best = null, bestD = Infinity;
    for (const h of anatomyFor(S.idx)) {
      const dx = (px - h.x) * fr.w, dy = (py - h.y) * fr.h;
      const d = Math.hypot(dx, dy) / Math.min(fr.w, fr.h);
      if (d <= h.radius * 1.15 && d < bestD) { bestD = d; best = h; }
    }
    return best;
  }

  function annotatedIndices() {
    if (!S.series) return [];
    const out = [];
    for (let i = 0; i < S.series.sliceCount; i++) if (sliceHasAnn(i)) out.push(i);
    return out;
  }
  function sliceHasCircle(i) {
    return findingHotspots(annSlice(i)).length > 0;
  }
  function circledIndices() {
    if (!S.series) return [];
    const out = [];
    for (let i = 0; i < S.series.sliceCount; i++) if (sliceHasCircle(i)) out.push(i);
    return out;
  }
  // Provenance colors: Radiology Report = warm gold, AI observation = bright cyan.
  const PROV_COLOR = { va: "#ffe169", ai: "#5ee0ff" };
  function isAiSource(src) { const s = String(src || "").toLowerCase(); return s === "ai" || s === "ai_observation"; }
  function isReportSource(src) { const s = String(src || "").toLowerCase(); return s === "va_report" || s === "radiology_report" || s === "va"; }
  // Dual aliases: legacy layman/provider and strict v2 plain_english/clinical (technical accepted too).
  function plainEnglishOf(raw) { return normText(raw && (raw.plain_english != null && raw.plain_english !== "" ? raw.plain_english : raw.layman)); }
  function clinicalOf(raw) {
    if (!raw) return "";
    for (const k of ["clinical", "technical", "provider"]) { const v = normText(raw[k]); if (v) return v; }
    return "";
  }
  function hotspotProv(h, sl) { const src = (h && h.source) || (sl && sl.source) || ""; return isAiSource(src) ? "ai" : "va"; }
  function sliceProv(i) {
    const a = annSlice(i);
    if (!a) return "va";
    const hs = findingHotspots(a);
    if (hs.length) return hs.some((h) => hotspotProv(h, a) === "va") ? "va" : "ai";
    return isAiSource(a.source) ? "ai" : "va";
  }

  const SEV_COLOR = { info: "rgba(143, 208, 238, 0.95)", notable: "rgba(240, 210, 122, 0.95)", attention: "rgba(255, 140, 105, 0.95)" };

  function drawHotspots(fr, vis) {
    if (!S.findings) return;
    const hs = hotspotsFor(S.idx);
    if (!hs.length) return;
    for (const k of vis) {
      const cv = panes[k].cv, ctx = cv.getContext("2d");
      const T = fitTransform(fr, cv.width, cv.height);
      const dpr = window.devicePixelRatio || 1;
      hs.forEach((h, n) => {
        const cx = T.ox + h.x * fr.w * T.s, cy = T.oy + h.y * fr.h * T.s;
        const r = Math.max(7 * dpr, h.radius * Math.min(fr.w, fr.h) * T.s);
        const active = S.hoverHotspot && S.hoverHotspot.id === h.id && S.hoverHotspot.n === n;
        ctx.save();
        const ring = PROV_COLOR[hotspotProv(h, annSlice(S.idx))];
        ctx.lineWidth = (active ? 4.5 : 3.5) * dpr;
        ctx.strokeStyle = "rgba(0,0,0,0.75)";
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = (active ? 2.5 : 2.0) * dpr;
        ctx.strokeStyle = ring;
        ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 2 * dpr;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        if (active) { ctx.fillStyle = hotspotProv(h, annSlice(S.idx)) === "ai" ? "rgba(94, 224, 255, 0.14)" : "rgba(255, 225, 105, 0.14)"; ctx.fill(); }
        // small pin tick at top of ring
        ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy - r - 5 * dpr); ctx.stroke();
        ctx.restore();
      });
    }
  }


  function closeHotspotPopup() {
    const pop = $("hotspotPopup");
    if (pop) pop.hidden = true;
    S.popupHotspot = null;
    clearFloatedPopup(pop);
  }
  function clearFloatedPopup(pop) {
    if (!pop) return;
    pop.classList.remove("popup-floated", "popup-dragging");
    pop.style.position = "";
    pop.style.left = "";
    pop.style.top = "";
    pop.style.right = "";
    pop.style.bottom = "";
    pop.style.transform = "";
    pop.style.width = "";
    delete pop.dataset.floated;
  }
  function clampFloatedPopup(pop, left, top) {
    const r = pop.getBoundingClientRect();
    const w = r.width || pop.offsetWidth;
    const head = pop.querySelector(".hotspot-popup-head, .adjust-head");
    const headH = head ? head.getBoundingClientRect().height : 32;
    const h = r.height || pop.offsetHeight;
    const pad = 8;
    const maxLeft = window.innerWidth - w - pad;
    const maxTop = h > window.innerHeight - pad * 2 ? pad : window.innerHeight - h - pad;
    return {
      left: Math.round(Math.max(pad, Math.min(Math.max(pad, maxLeft), left))),
      top: Math.round(Math.max(pad, Math.min(Math.max(pad, maxTop), top))),
    };
  }
  function floatPopupTo(pop, left, top) {
    const pos = clampFloatedPopup(pop, left, top);
    pop.style.position = "fixed";
    pop.style.left = pos.left + "px";
    pop.style.top = pos.top + "px";
    pop.style.right = "auto";
    pop.style.bottom = "auto";
    pop.style.transform = "none";
    pop.classList.add("popup-floated");
    pop.dataset.floated = "1";
  }
  function initPopupDrag(pop, headSel) {
    if (!pop) return;
    const head = pop.querySelector(headSel);
    if (!head) return;
    let drag = null;
    head.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest("button, a, input, select, textarea, summary")) return;
      const r = pop.getBoundingClientRect();
      if (pop.dataset.floated !== "1") {
        pop.style.width = Math.round(r.width) + "px";
        floatPopupTo(pop, r.left, r.top);
      }
      const placed = pop.getBoundingClientRect();
      drag = { id: e.pointerId, dx: e.clientX - placed.left, dy: e.clientY - placed.top };
      head.setPointerCapture(e.pointerId);
      pop.classList.add("popup-dragging");
      document.body.classList.add("popup-dragging");
      e.preventDefault();
    });
    head.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      floatPopupTo(pop, e.clientX - drag.dx, e.clientY - drag.dy);
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      drag = null;
      pop.classList.remove("popup-dragging");
      document.body.classList.remove("popup-dragging");
      const r = pop.getBoundingClientRect();
      floatPopupTo(pop, r.left, r.top);
    };
    head.addEventListener("pointerup", end);
    head.addEventListener("pointercancel", end);
  }
  function addPopupRow(body, label, text, cls) {
    if (text == null) return;
    const value = String(text).trim();
    if (!value) return;
    const d = document.createElement("div");
    if (cls) d.className = cls;
    const l = document.createElement("span");
    l.className = "lbl";
    l.textContent = label;
    d.append(l, document.createTextNode(value));
    body.appendChild(d);
  }
  function normText(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }
  function sameText(a, b) {
    return normText(a).toLowerCase() === normText(b).toLowerCase();
  }
  function isKosBoilerplate(s) {
    return /of interest|key object|no text caption|no embedded text/i.test(String(s || ""));
  }
  function richerText(a, b) {
    const A = normText(a), B = normText(b);
    if (!A) return B;
    if (!B) return A;
    if (sameText(A, B)) return A.length >= B.length ? A : B;
    const al = A.toLowerCase(), bl = B.toLowerCase();
    if (al.includes(bl)) return A;
    if (bl.includes(al)) return B;
    return null;
  }
  function addInlineBlock(body, lead, text) {
    const value = normText(text);
    if (!value) return;
    const d = document.createElement("div");
    d.className = "hs-line";
    if (lead) {
      const b = document.createElement("b");
      b.textContent = lead + " ";
      d.appendChild(b);
    }
    d.appendChild(document.createTextNode(value));
    body.appendChild(d);
  }
  function seriesSentences(note) {
    return normText(note).split(/(?<=\.)\s+/).map((s) => s.trim()).filter(Boolean);
  }
  function technicalSeriesSpec(note) {
    const parts = seriesSentences(note);
    const clean = parts.map((s) => s.replace(/\[AI(?: note)?\s*[\u2014-]+\s*flagged because[^\]]*\]\s*/gi, "").trim()).filter(Boolean);
    const spec = clean.find((s) => /\(\s*\d+\s+slices/i.test(s) || /\bFOV\b/i.test(s) || /\b\d+(?:\.\d+)?\s*mm\b/i.test(s));
    return spec ? spec.replace(/\.$/, "") : "";
  }
  function extraSeriesNotes(note) {
    return seriesSentences(note).filter((s) => {
      if (/\(\s*\d+\s+slices/i.test(s)) return false;
      if (/bookmarked|key object|of interest|kos/i.test(s)) return false;
      return true;
    });
  }
  // Structured popup text: Clinical / Plain English paragraphs, AI provenance as a muted note underneath.
  function rawHotspotById(id) {
    const a = annSlice(S.idx);
    if (!a || !Array.isArray(a.hotspots)) return null;
    return a.hotspots.find((x) => x && typeof x === "object" && String(x.id) === String(id)) || null;
  }
  function addPopupSection(body, cls, label, text) {
    const p = document.createElement("p");
    p.className = "popup-section " + cls;
    const b = document.createElement("b");
    b.textContent = label + " ";
    p.append(b, document.createTextNode(text));
    body.appendChild(p);
    return p;
  }
  // Fallback for raw note text: split Plain English and Clinical sections.
  function splitNoteText(text) {
    let s = normText(text).replace(/\[(AI(?: note)?)\s*[\u2014-]+\s*flagged because\s*([^\]]*)\]/gi, "").replace(/\s{2,}/g, " ").trim();
    const m = /\b(?:Clinical|Technical):\s*/.exec(s);
    const plainLead = /^(?:Plain English|Layman):\s*/;
    if (!m) return { layman: s.replace(plainLead, ""), tech: "", hadLayman: plainLead.test(s) };
    const before = s.slice(0, m.index).trim();
    const after = s.slice(m.index + m[0].length).trim();
    if (!before) return { layman: "", tech: after, hadLayman: false, plainAfter: false };
    return { layman: before.replace(plainLead, "").trim(), tech: after, hadLayman: true };
  }
  function findingTexts(raw, fallbackText) {
    const layman = plainEnglishOf(raw);
    const provider = clinicalOf(raw);
    if (layman || provider) return { plain: layman, clinical: provider, plainLabeled: true };
    const parts = splitNoteText(fallbackText);
    return { plain: parts.layman, clinical: parts.tech, plainLabeled: parts.hadLayman };
  }
  function voiceShows(which) {
    const m = S.voiceMode || "both";
    return m === "both" || m === which;
  }
  function renderStructuredPopup(body, raw, fallbackText) {
    const t = findingTexts(raw, fallbackText);
    if (t.clinical && voiceShows("clinical")) addPopupSection(body, "popup-tech", "Clinical:", t.clinical);
    if (t.plain && voiceShows("plain")) addPopupSection(body, "popup-layman", t.plainLabeled || t.clinical ? "Plain English:" : "", t.plain);
    if (!t.clinical && !t.plain) {
      const fb = cleanLabelText(fallbackText);
      if (fb) addPopupSection(body, "popup-layman", "", fb);
    }
    const notes = [];
    for (const key of ["flag_reason", "ai_note_reason"]) {
      const v = normText(raw && raw[key]);
      if (v && !notes.includes(v)) notes.push(v);
    }
    if (notes.length) {
      const p = document.createElement("p");
      p.className = "popup-ai-note";
      p.textContent = "AI note: " + notes.join(" ");
      body.appendChild(p);
    }
  }

  function openHotspotPopup(h) {
    const pop = $("hotspotPopup");
    const body = $("hotspotPopupBody");
    if (!pop || !body || !h) return;
    const sl = annSlice(S.idx) || {};
    const se = annSeries() || {};
    const st = annStudy() || {};
    const header = normText(h.label) || normText(sl.title) || "Finding";
    $("hotspotPopupLabel").textContent = header;
    pop.classList.toggle("prov-ai", hotspotProv(rawHotspotById(h.id) || h, sl) === "ai");
    body.textContent = "";
    const title = normText(sl.title);
    if (title && !sameText(title, header)) {
      const sub = document.createElement("div");
      sub.className = "hs-subtitle";
      sub.textContent = title;
      body.appendChild(sub);
    }

    renderStructuredPopup(body, rawHotspotById(h.id) || h, h.detail || h.description || "");

    const seriesNote = typeof se.series_note === "string" ? se.series_note : "";
    const footerBits = [];
    const source = normText(sl.source_ref || h.source_ref || "");
    if (source) footerBits.push(source);
    const spec = technicalSeriesSpec(seriesNote);
    if (spec) footerBits.push(spec);
    if (footerBits.length) {
      const foot = document.createElement("div");
      foot.className = "hs-footer";
      foot.textContent = footerBits.join(" · ");
      body.appendChild(foot);
    }

    const summary = typeof st.summary === "string" ? normText(st.summary) : "";
    if (summary) {
      const det = document.createElement("details");
      det.className = "hs-study-details";
      const sum = document.createElement("summary");
      sum.textContent = "Full study summary";
      const p = document.createElement("div");
      p.textContent = summary;
      det.append(sum, p);
      body.appendChild(det);
    }

    const keepFloat = pop.dataset.floated === "1" && !pop.hidden;
    const prev = keepFloat ? pop.getBoundingClientRect() : null;
    pop.hidden = false;
    S.popupHotspot = h;
    if (keepFloat && prev) floatPopupTo(pop, prev.left, prev.top);
    else {
      clearFloatedPopup(pop);
      placeHotspotPopup(h);
    }
  }
  function placeHotspotPopup(h) {
    const pop = $("hotspotPopup");
    const vp = $("viewport");
    if (!pop || pop.hidden || !vp) return;
    pop.style.left = "50%";
    pop.style.top = S.layout === "stack" ? "50%" : "42%";
    pop.style.transform = "translate(-50%, -50%)";
    const fr = S.frames[S.idx];
    if (!fr || !h) return;
    const pane = panes.enh && !panes.enh.el.hidden ? panes.enh : panes.raw;
    const cv = pane.cv;
    const T = fitTransform(fr, cv.width, cv.height);
    const dpr = window.devicePixelRatio || 1;
    const cx = (T.ox + h.x * fr.w * T.s) / dpr;
    const cy = (T.oy + h.y * fr.h * T.s) / dpr;
    const vr = vp.getBoundingClientRect();
    const cr = cv.getBoundingClientRect();
    const hx = cr.left - vr.left + cx;
    const hy = cr.top - vr.top + cy;
    const pr = pop.getBoundingClientRect();
    const pad = 10;
    const overlaps = hx >= pr.left - vr.left - pad && hx <= pr.right - vr.left + pad && hy >= pr.top - vr.top - pad && hy <= pr.bottom - vr.top + pad;
    if (!overlaps) return;
    const below = hy < vr.height * 0.5;
    pop.style.top = below ? "auto" : "12px";
    if (below) {
      pop.style.top = "auto";
      pop.style.bottom = "36px";
      pop.style.transform = "translate(-50%, 0)";
    } else {
      pop.style.bottom = "auto";
      pop.style.transform = "translate(-50%, 0)";
    }
  }

  function hotspotAt(fr) {
    S.hoverHotspot = null;
    if (!S.findings || !S.hoverPoint) return;
    const hs = hotspotsFor(S.idx);
    const px = S.hoverPoint.x / fr.w, py = S.hoverPoint.y / fr.h;
    let best = null, bestD = Infinity;
    hs.forEach((h, n) => {
      const dx = (px - h.x) * fr.w, dy = (py - h.y) * fr.h;
      const d = Math.hypot(dx, dy) / Math.min(fr.w, fr.h);
      if (d <= h.radius * 1.15 && d < bestD) { bestD = d; best = Object.assign({ n }, h); }
    });
    S.hoverHotspot = best;
  }

  function renderFindings() {
    const card = $("findingsCard");
    const st = annStudy(), se = annSeries(), sl = annSlice(S.idx);
    const ann = annotatedIndices();
    const circled = circledIndices();
    // scrubber ticks
    const ticks = $("scrubTicks"); ticks.textContent = "";
    const n = S.series ? S.series.sliceCount : 1;
    if (S.findings && n > 1) for (const i of ann) { const m = document.createElement("i"); m.style.left = (i / (n - 1) * 100) + "%"; if (sliceProv(i) === "ai") m.className = "prov-ai"; ticks.appendChild(m); }
    const summary = st && typeof st.summary === "string" ? st.summary.trim() : "";
    const seriesNote = se && typeof se.series_note === "string" ? se.series_note.trim() : "";
    const hasSlice = !!(sl && (sl.title || sl.finding || findingHotspots(sl).length));
    const show = S.findings && (summary || seriesNote || hasSlice || ann.length);
    card.hidden = !show;
    if (!show) return;
    const cardAi = !!S.series && sliceProv(S.idx) === "ai" && !!(sl && (sl.title || sl.finding || (Array.isArray(sl.hotspots) && sl.hotspots.length)));
    card.classList.toggle("prov-ai", cardAi);
    const kick = card.querySelector(".findings-kicker");
    if (kick) kick.textContent = cardAi ? "AI Note" : "Findings";
    $("findingsTitle").textContent = hasSlice && sl.title ? String(sl.title) : (ann.length ? "No finding on this slice" : (seriesNote ? "Series note" : "Study summary"));
    const pv = $("findingsPreview");
    if (pv) pv.textContent = hasSlice && sl.finding ? String(sl.finding) : (seriesNote || summary || "");
    const body = $("findingsBody"); body.textContent = "";
    const row = (label, text, cls) => { const d = document.createElement("div"); if (cls) d.className = cls; const l = document.createElement("span"); l.className = "lbl"; l.textContent = label; d.append(l, document.createTextNode(text)); body.appendChild(d); };
    if (hasSlice && sl.finding) row("Slice " + (S.idx + 1), String(sl.finding));
    if (hasSlice && sl.source_ref) row("Source", String(sl.source_ref), "src");
    if (hasSlice && findingHotspots(sl).length) {
      const ul = document.createElement("ul");
      for (const h of hotspotsFor(S.idx)) { const li = document.createElement("li"); li.className = "sev-" + h.severity; {
        const raw = rawHotspotById(h.id) || {};
        const t = findingTexts(raw, h.description || "");
        const name = document.createElement("b"); name.textContent = h.label || "Hotspot"; li.appendChild(name);
        if (t.clinical && voiceShows("clinical")) { const p = document.createElement("p"); p.className = "popup-section popup-tech"; const bb = document.createElement("b"); bb.textContent = "Clinical: "; p.append(bb, document.createTextNode(t.clinical)); li.appendChild(p); }
        if (t.plain && voiceShows("plain")) { const p = document.createElement("p"); p.className = "popup-section popup-layman"; const bb = document.createElement("b"); bb.textContent = t.plainLabeled || t.clinical ? "Plain English: " : ""; p.append(bb, document.createTextNode(t.plain)); li.appendChild(p); }
      } ul.appendChild(li); }
      body.appendChild(ul);
    }
    if (seriesNote) row("Series " + S.series.number, seriesNote);
    if (summary) row(S.study.name + " summary", summary);
  }

  function nextAnnotated() {
    const ann = circledIndices();
    if (!ann.length) return;
    const nxt = ann.find((i) => i > S.idx);
    setIndex(nxt !== undefined ? nxt : ann[0]);
  }

  // Playback-bar finding skip arrows: jump between the gold tick slices of the current series (wraps).
  // Same series, so zoom and pan are kept, as with scrubbing and slice stepping.
  function updateFindingSkipButtons() {
    const has = circledIndices().length > 0; // circled finding slices only, not circle-free key-image notes
    for (const [id, tip] of [["prevFindingSkip", "Previous finding slice"], ["nextFindingSkip", "Next finding slice"]]) {
      const b = $(id);
      if (!b) continue;
      b.disabled = !has;
      b.title = has ? tip : "No circled findings in this series";
    }
  }
  function skipFindingSlice(d) {
    const ann = circledIndices();
    if (!ann.length) return;
    let target;
    if (d > 0) { target = ann.find((i) => i > S.idx); if (target === undefined) target = ann[0]; }
    else { const before = ann.filter((i) => i < S.idx); target = before.length ? before[before.length - 1] : ann[ann.length - 1]; }
    setIndex(target);
  }

  // ---------- Findings to Review list + Loop Findings Only ----------
  function seriesAnnFor(study, series) {
    if (!S.annotations) return null;
    const st = S.annotations.studies[study.study_id || study.id];
    if (!st || !st.series || typeof st.series !== "object") return null;
    const se = st.series[String(series.series_id || series.number)];
    return se && typeof se === "object" ? se : null;
  }
  function resolveKey(series, key) {
    // slice_key: 1-based sorted slice number, else the stored instance number
    const k = String(key).trim();
    const n = Number(k);
    if (!isFinite(n)) return -1;
    if (Number.isInteger(n) && n >= 1 && n <= series.sliceCount) return n - 1;
    return series.slices.findIndex((sl) => String(sl.instance) === k);
  }
  function severityOf(a) {
    const order = { info: 0, notable: 1, attention: 2 };
    let best = "info";
    if (a && ["info", "notable", "attention"].includes(a.severity)) best = a.severity;
    if (a && Array.isArray(a.hotspots)) for (const h of a.hotspots) if (h && !isAnatomyMark(h) && order[h.severity] > order[best]) best = h.severity;
    return best;
  }
  function collectReviewItems() {
    const items = [];
    if (!S.annotations || !S.manifest) return items;
    for (const study of S.manifest.studies) {
      for (const series of study.series) {
        const sa = seriesAnnFor(study, series);
        if (!sa || !sa.slices || typeof sa.slices !== "object") continue;
        const seen = new Set();
        for (const key of Object.keys(sa.slices)) {
          const a = sa.slices[key];
          if (!a || typeof a !== "object") continue;
          const idx = resolveKey(series, key);
          if (idx < 0 || seen.has(idx)) continue;
          const has = findingHotspots(a).length > 0;
          if (!has) continue;
          seen.add(idx);
          let range = null;
          if (Array.isArray(a.slice_range) && a.slice_range.length === 2) {
            let r0 = resolveKey(series, a.slice_range[0]), r1 = resolveKey(series, a.slice_range[1]);
            if (r0 >= 0 && r1 >= 0) { if (r0 > r1) [r0, r1] = [r1, r0]; range = [r0, r1]; }
          }
          items.push({ study, series, idx, range, ann: a, severity: severityOf(a) });
        }
      }
    }
    return items;
  }
  function renderReviewHighlight() {
    const list = $("reviewList");
    if (!list || !list.children.length) return;
    renderReviewList();
  }

  function explicitGroup(it, h) {
    const g = (h && h.group) || (it.ann && it.ann.group);
    return typeof g === "string" && g.trim() ? g.trim() : "";
  }
  function classifyIssue(it, h) {
    const explicit = explicitGroup(it, h);
    if (explicit) return { id: it.study.id + "|explicit|" + explicit.toLowerCase(), title: explicit };
    const label = String((h && h.label) || "");
    const title = String((it.ann && it.ann.title) || "");
    const fallback = label || title || "Finding";
    return { id: it.study.id + "|label|" + fallback.toLowerCase(), title: fallback };
  }
  function shortSequence(series) {
    const d = String(series.description || "");
    const rules = [
      [/POST\s+SAG\s+T1\s+FS/i, "Post-Contrast Sagittal T1 FS"],
      [/POST\s+AX\s+T1\s+FS/i, "Post-Contrast Axial T1 FS"],
      [/SAG\s+STIR|STIR\s+SAG/i, "Sagittal STIR"],
      [/SAG\s+T2/i, "Sagittal T2"],
      [/SAG\s+T1/i, "Sagittal T1"],
      [/AX\s+T2/i, "Axial T2"],
      [/AX\s+T1/i, "Axial T1"],
    ];
    for (const [re, name] of rules) if (re.test(d)) return name;
    return d || ("Series " + series.number);
  }
  function issueViews(entries) {
    const bySeries = new Map();
    for (const e of entries) {
      const key = e.study.id + "|" + e.series.id;
      if (!bySeries.has(key)) bySeries.set(key, []);
      bySeries.get(key).push(e);
    }
    const views = [];
    for (const list of bySeries.values()) {
      list.sort((a, b) => a.idx - b.idx);
      let run = [];
      const flush = () => {
        if (!run.length) return;
        const slices = run.map((e) => e.idx + 1);
        const mid = (slices[0] + slices[slices.length - 1]) / 2;
        let best = run[0];
        let bestD = Infinity;
        for (const e of run) {
          const d = Math.abs((e.idx + 1) - mid);
          const n = e.idx + 1;
          const bestN = best.idx + 1;
          if (d < bestD - 1e-9 || (Math.abs(d - bestD) < 1e-9 && ((n === 2 || n === 33) && !(bestN === 2 || bestN === 33)))) {
            best = e; bestD = d;
          } else if (Math.abs(d - bestD) < 1e-9 && n < bestN && !((bestN === 2 || bestN === 33) && !(n === 2 || n === 33))) {
            best = e;
          }
        }
        const featured = run.find((e) => sliceIsFeatured(e.ann));
        if (featured) best = featured;
        const labels = [];
        for (const e of run) for (const lab of e.labels) if (!labels.includes(lab)) labels.push(lab);
        views.push({ study: run[0].study, series: run[0].series, start: slices[0], end: slices[slices.length - 1], slices, primary: best, labels });
        run = [];
      };
      for (const e of list) {
        if (run.length && e.idx !== run[run.length - 1].idx + 1) flush();
        run.push(e);
      }
      flush();
    }
    views.sort((a, b) => {
      const sa = a.study.id.localeCompare(b.study.id);
      if (sa) return sa;
      const na = Number(a.series.number) - Number(b.series.number);
      if (na) return na;
      return a.start - b.start;
    });
    return views;
  }
  function sliceIsFeatured(ann) {
    if (!ann || typeof ann !== "object") return false;
    if (ann.featured === true) return true;
    const lists = [];
    if (Array.isArray(ann.hotspots)) lists.push(ann.hotspots);
    if (Array.isArray(ann.anatomy)) lists.push(ann.anatomy);
    for (const list of lists) {
      if (list.some((h) => h && typeof h === "object" && h.featured === true)) return true;
    }
    return false;
  }
  function viewLabel(view, groupTitle) {
    const seq = shortSequence(view.series);
    let range = view.start === view.end ? "Slice " + view.start : "Slices " + view.start + "–" + view.end;
    let extra = "";
    if (/kidney|renal/i.test(groupTitle)) {
      const labs = view.labels.join(" ").toLowerCase();
      if (labs.includes("left") && labs.includes("right")) extra = " — Right & Left Kidney";
      else if (labs.includes("left")) extra = " — Left Kidney";
      else if (labs.includes("right")) extra = " — Right Kidney";
    } else if (/foramina|disc/.test(groupTitle.toLowerCase()) && /foramen|foraminal/.test(view.labels.join(" ").toLowerCase()) && !/sagittal/i.test(seq)) {
      extra = " — Right Neural Foramen";
    }
    return seq + " · " + range + extra;
  }
  function stripAiWrappers(text) {
    return String(text || "")
      .replace(/\[[^\]]*(?:AI|flagged because)[^\]]*\]/gi, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  function cleanGroupPreview(grp) {
    for (const e of grp.entries) {
      const f = stripAiWrappers(e.ann && e.ann.finding);
      if (f && !/flagged because/i.test(f)) return f;
    }
    for (const e of grp.entries) {
      for (const h of findingHotspots(e.ann)) {
        const lay = stripAiWrappers(plainEnglishOf(h));
        if (lay) return lay;
        const prov = stripAiWrappers(clinicalOf(h));
        if (prov) return prov;
      }
    }
    return "";
  }

  function buildIssueGroups(items) {
    const groups = new Map();
    for (const it of items) {
      const hs = findingHotspots(it.ann);
      const placed = new Set();
      for (const h of hs) {
        const g = classifyIssue(it, h);
        if (placed.has(g.id)) {
          const existing = groups.get(g.id).entries.find((e) => e.study.id === it.study.id && e.series.id === it.series.id && e.idx === it.idx);
          if (existing && h.label && !existing.labels.includes(String(h.label))) existing.labels.push(String(h.label));
          continue;
        }
        placed.add(g.id);
        if (!groups.has(g.id)) groups.set(g.id, { id: g.id, title: g.title, study: it.study, entries: [], severity: "info" });
        const grp = groups.get(g.id);
        grp.entries.push({ study: it.study, series: it.series, idx: it.idx, ann: it.ann, severity: it.severity, labels: h.label ? [String(h.label)] : [], prov: hotspotProv(h, it.ann) });
        const order = { info: 0, notable: 1, attention: 2 };
        if (order[it.severity] > order[grp.severity]) grp.severity = it.severity;
      }
    }
    const out = [];
    for (const grp of groups.values()) {
      grp.views = issueViews(grp.entries);
      grp.sliceCount = grp.entries.length;
      grp.viewCount = grp.views.length;
      grp.preview = cleanGroupPreview(grp);
      out.push(grp);
    }
    const studyOrder = (id) => {
      const i = S.manifest.studies.findIndex((s) => s.id === id);
      return i < 0 ? 99 : i;
    };
    out.sort((a, b) => {
      const s = studyOrder(a.study.id) - studyOrder(b.study.id);
      if (s) return s;
      return a.title.localeCompare(b.title);
    });
    return out;
  }
  function groupContainsCurrent(grp) {
    if (!S.study || !S.series) return false;
    return grp.entries.some((e) => e.study.id === S.study.id && e.series.id === S.series.id && e.idx === S.idx);
  }
  function renderReviewList() {
    S.reviewItems = collectReviewItems();
    const list = $("reviewList"); list.textContent = "";
    const shownItems = S.reviewItems.filter((it) => S.reviewFilter === "all" || (S.study && it.study.id === S.study.id));
    const groups = buildIssueGroups(shownItems);
    const studyGroups = buildIssueGroups(S.reviewItems.filter((it) => S.study && it.study.id === S.study.id));
    const allGroups = buildIssueGroups(S.reviewItems);
    const badge = $("reviewBadge");
    badge.textContent = String(groups.length);
    badge.classList.toggle("has", groups.length > 0);
    const studyPill = document.querySelector('[data-review-filter="study"]');
    const allPill = document.querySelector('[data-review-filter="all"]');
    if (studyPill) studyPill.textContent = "Current Study (" + studyGroups.length + ")";
    if (allPill) allPill.textContent = "All Studies (" + allGroups.length + ")";
    $("reviewEmpty").hidden = groups.length > 0;
    $("reviewEmpty").textContent = S.reviewItems.length ? "No findings marked in this study. Switch to All Studies to see the others." : "No findings marked yet. Findings appear here when they are added to annotations.json.";

    const sliceKey = (S.study ? S.study.id : "") + "|" + (S.series ? S.series.id : "") + "|" + S.idx;
    if (S.groupSliceKey !== sliceKey) {
      S.groupSliceKey = sliceKey;
      S.groupManual = {};
    }
    if (!S.groupManual) S.groupManual = {};

    for (const grp of groups) {
      const active = groupContainsCurrent(grp);
      const expanded = Object.prototype.hasOwnProperty.call(S.groupManual, grp.id) ? S.groupManual[grp.id] : active;
      const wrap = document.createElement("div");
      wrap.className = "issue-group" + (active ? " current" : "") + (expanded ? " open" : "");
      wrap.dataset.group = grp.id;

      const head = document.createElement("button");
      head.type = "button";
      head.className = "issue-head";
      head.setAttribute("aria-expanded", String(expanded));
      const top = document.createElement("span");
      top.className = "issue-top";
      const dot = document.createElement("span");
      dot.className = "dot " + grp.severity + (grp.entries.length && grp.entries.every((e) => e.prov === "ai") ? " prov-ai" : " prov-va");
      const chev = document.createElement("span");
      chev.className = "issue-chev";
      chev.textContent = expanded ? "▾" : "▸";
      const title = document.createElement("span");
      title.className = "issue-title";
      title.textContent = grp.title;
      const pill = document.createElement("span");
      pill.className = "issue-pill";
      pill.textContent = grp.viewCount + (grp.viewCount === 1 ? " view" : " views") + (grp.sliceCount !== grp.viewCount ? " · " + grp.sliceCount + " slices" : "");
      top.append(dot, chev, title);
      head.appendChild(top);
      if (grp.viewCount === 1) {
        const where = document.createElement("span");
        where.className = "issue-where";
        where.textContent = viewLabel(grp.views[0], grp.title);
        head.appendChild(where);
      } else if (grp.preview) {
        const prev = document.createElement("span");
        prev.className = "issue-prev";
        prev.textContent = grp.preview;
        head.appendChild(prev);
      }
      const pillRow = document.createElement("span");
      pillRow.className = "issue-pill-row";
      pillRow.appendChild(pill);
      head.appendChild(pillRow);
      head.addEventListener("click", () => {
        if (grp.viewCount === 1) {
          const v = grp.views[0];
          jumpToFinding({ study: v.study, series: v.series, idx: v.primary.idx });
          return;
        }
        S.groupManual[grp.id] = !expanded;
        renderReviewList();
      });
      wrap.appendChild(head);

      if (expanded && grp.viewCount > 1) {
        const kids = document.createElement("div");
        kids.className = "issue-children";
        for (const v of grp.views) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "issue-child";
          const current = S.study && S.series && v.study.id === S.study.id && v.series.id === S.series.id && S.idx + 1 >= v.start && S.idx + 1 <= v.end;
          if (current) b.classList.add("current");
          b.textContent = viewLabel(v, grp.title);
          b.addEventListener("click", (ev) => {
            ev.stopPropagation();
            S.groupManual[grp.id] = true;
            jumpToFinding({ study: v.study, series: v.series, idx: v.primary.idx });
          });
          kids.appendChild(b);
        }
        wrap.appendChild(kids);
      }
      list.appendChild(wrap);
    }
    updateFindingControls();
  }
  function jumpToFinding(it) {
    resetView(); // tile jump: back to 100% zoom, no pan
    S.findings = true; $("findingsBtn").setAttribute("aria-pressed", "true");
    if (!S.study || S.study.id !== it.study.id) {
      S.pendingJump = it;
      selectStudy(it.study.id, true);
      return;
    }
    if (!S.series || S.series.id !== it.series.id) {
      S.pendingJump = it;
      selectSeries(it.series.id);
      return;
    }
    S.pendingJump = null;
    setIndex(it.idx);
    flashFindings();
    if (window.innerWidth <= 980) document.body.classList.add("series-collapsed");
  }
  function flashFindings() {
    const c = $("findingsCard");
    // compact strip: details drawer stays as the user left it
    c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash");
  }
  function setSide(side) {
    S.side = side;
    for (const b of document.querySelectorAll("[data-side]")) b.setAttribute("aria-selected", String(b.dataset.side === side));
    $("seriesList").hidden = side !== "series";
    $("reviewPanel").hidden = side !== "review";
  }

  // Marked slices in the active series (0-based), including slice_range expansion, optional +/-2 padding.
  function markedSetForActive() {
    const out = new Set();
    if (!S.series || !S.study) return [];
    const sa = seriesAnnFor(S.study, S.series);
    if (!sa || !sa.slices || typeof sa.slices !== "object") return [];
    const n = S.series.sliceCount;
    for (const key of Object.keys(sa.slices)) {
      const a = sa.slices[key];
      if (!a || typeof a !== "object") continue;
      const idx = resolveKey(S.series, key);
      if (idx < 0) continue;
      if (!(findingHotspots(a).length > 0)) continue;
      out.add(idx);
      if (Array.isArray(a.slice_range) && a.slice_range.length === 2) {
        let r0 = resolveKey(S.series, a.slice_range[0]), r1 = resolveKey(S.series, a.slice_range[1]);
        if (r0 >= 0 && r1 >= 0) { if (r0 > r1) [r0, r1] = [r1, r0]; for (let i = r0; i <= r1; i++) out.add(i); }
      }
    }
    if (S.padFindings && out.size) {
      for (const i of Array.from(out)) for (let d = -2; d <= 2; d++) if (i + d >= 0 && i + d < n) out.add(i + d);
    }
    return Array.from(out).sort((x, y) => x - y);
  }
  function updateFindingControls() {
    const marked = markedSetForActive();
    const btn = $("loopFindingsBtn");
    const none = marked.length === 0;
    if (none && S.loopFindings) S.loopFindings = false;
    btn.disabled = none;
    const clear = "Playback skips directly between slices with findings; use Prev Finding / Next Finding for manual jumps";
    btn.title = none ? "No slices with findings in this series" : clear + " (" + marked.length + " slice" + (marked.length === 1 ? "" : "s") + " with findings)";
    btn.setAttribute("aria-label", "Findings Only: " + btn.title);
    btn.setAttribute("aria-pressed", String(S.loopFindings));
    $("padFindings").disabled = none;
    const items = reviewScope();
    $("prevFindingBtn").disabled = !items.length;
    $("nextFindingBtn").disabled = !items.length;
    $("prevFindingBtn").title = items.length ? "Previous finding ([)" : "No marked findings";
    $("nextFindingBtn").title = items.length ? "Next finding (])" : "No marked findings";
  }
  function reviewScope() {
    const all = S.reviewItems.length ? S.reviewItems : collectReviewItems();
    return all.filter((it) => S.reviewFilter === "all" || (S.study && it.study.id === S.study.id));
  }
  function stepFinding(d) {
    const items = reviewScope();
    if (!items.length) return;
    const order = (it) => [S.manifest.studies.indexOf(it.study), it.study.series.indexOf(it.series), it.idx];
    const cmp = (a, b) => { for (let k = 0; k < 3; k++) if (a[k] !== b[k]) return a[k] - b[k]; return 0; };
    const cur = S.study && S.series ? [S.manifest.studies.indexOf(S.study), S.study.series.indexOf(S.series), S.idx] : [-1, -1, -1];
    let target = null;
    if (d > 0) target = items.find((it) => cmp(order(it), cur) > 0) || items[0];
    else { const before = items.filter((it) => cmp(order(it), cur) < 0); target = before.length ? before[before.length - 1] : items[items.length - 1]; }
    jumpToFinding(target);
  }
  function snapToMarked() {
    if (!S.loopFindings) return;
    const m = markedSetForActive();
    if (m.length && !m.includes(S.idx)) {
      const nxt = m.find((i) => i > S.idx);
      setIndex(nxt !== undefined ? nxt : m[0]);
    }
  }

  function renderStudyTabs() {
    const nav = $("studyTabs");
    nav.textContent = "";
    for (const st of S.manifest.studies) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "study-tab"; b.setAttribute("role", "tab");
      b.dataset.study = st.id;
      const t = document.createElement("b"); t.textContent = st.date ? st.name + " (" + st.date + ")" : st.name;
      const s = document.createElement("small"); s.textContent = st.sliceCount + " slices \u00b7 " + st.seriesCount + " series";
      b.append(t, s);
      b.addEventListener("click", () => selectStudy(st.id));
      nav.appendChild(b);
    }
  }

  function selectStudy(id, keepJump) {
    closeHotspotPopup();
    if (S.study && S.study.id !== id) resetView();
    if (!keepJump) S.pendingJump = null;
    S.study = S.manifest.studies.find((s) => s.id === id) || S.manifest.studies[0];
    for (const b of $("studyTabs").children) b.setAttribute("aria-selected", String(b.dataset.study === S.study.id));
    renderSeriesList();
    if (S.pendingJump && S.pendingJump.study.id === S.study.id) { selectSeries(S.pendingJump.series.id); return; }
    // Prefer the first diagnostic (non-scout) series.
    const first = S.study.series.find((s) => s.sequence !== "scout") || S.study.series[0];
    selectSeries(first.id);
  }

  function fmtThk(t) { return t && t.length ? t.map((x) => String(x)).join("/") + " mm" : "n/a"; }

  function humanSeriesTitle(se) {
    const desc = String(se.description || "");
    const plane = String(se.plane || "");
    const seq = String(se.sequence || "");
    if (seq === "scout" || /SURVEY|SCOUT|LOCALIZER|easyscout/i.test(desc)) return "Survey / Localizer";
    const view = plane === "Axial" ? "Cross-Section" : plane === "Coronal" ? "Front View" : plane === "Sagittal" ? "Side View" : (plane || "Series");
    let kind = "";
    if (seq === "t1post" || /POST/i.test(desc)) kind = plane === "Axial" ? "Post-Contrast Axial T1" : "Post-Contrast T1";
    else if (seq === "stir" || /STIR/i.test(desc)) kind = "Fluid / STIR";
    else if (seq === "t1") kind = plane === "Axial" ? "Axial T1" : "T1 Anatomy";
    else if (seq === "t2") kind = plane === "Axial" ? "Axial T2" : "T2 Anatomy";
    else kind = se.sequenceLabel || desc;
    let extra = "";
    if (/UPPER/i.test(desc)) extra = " \u00b7 Upper";
    else if (/LOWER/i.test(desc)) extra = " \u00b7 Lower";
    else if (/GETI/i.test(desc)) extra = " \u00b7 GETI";
    return view + " \u00b7 " + kind + extra;
  }

  function renderSeriesList() {
    const list = $("seriesList");
    list.textContent = "";
    for (const se of S.study.series) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "series-item"; b.setAttribute("role", "option"); b.dataset.series = se.id;
      const d = document.createElement("span"); d.className = "desc"; d.textContent = humanSeriesTitle(se);
      const n = document.createElement("span"); n.className = "num"; n.textContent = "S" + se.number + " \u00b7 " + se.description;
      const m = document.createElement("span"); m.className = "meta";
      m.textContent = se.sliceCount + " slices \u00b7 " + se.plane + " \u00b7 " + fmtThk(se.thickness);
      b.append(d, n, m);
      b.addEventListener("click", () => { selectSeries(se.id); if (window.innerWidth <= 980) document.body.classList.add("series-collapsed"); });
      list.appendChild(b);
    }
  }

  function selectSeries(id) {
    closeHotspotPopup();
    const se = S.study.series.find((s) => s.id === id) || S.study.series[0];
    if (S.series && S.series.id !== se.id) resetView();
    S.series = se; S.dir = 1;
    if (S.autoPreset) applyAutoPreset();
    const jump = S.pendingJump && S.pendingJump.series.id === se.id && S.pendingJump.study.id === S.study.id ? S.pendingJump : null;
    S.pendingJump = null;
    S.idx = jump ? Math.max(0, Math.min(se.sliceCount - 1, jump.idx)) : 0;
    for (const b of $("seriesList").children) b.setAttribute("aria-selected", String(b.dataset.series === se.id));
    const sc = $("scrub"); sc.max = String(se.sliceCount); sc.value = String(S.idx + 1);
    preloadSeries(se);
    updateFindingControls();
    if (jump) flashFindings();
    renderReviewHighlight();
  }

  function preloadSeries(se) {
    const token = ++S.loadToken;
    const frames = new Array(se.sliceCount).fill(null);
    S.frames = frames;
    const started = new Set();
    const queue = [];
    let active = 0;
    let done = 0;
    const CONC = 5;
    const pre = $("preload");

    function showTargetLoading() {
      if (token !== S.loadToken) return;
      if (frames[S.idx]) { pre.hidden = true; return; }
      pre.hidden = false;
      $("preloadFill").style.width = Math.round((done / se.sliceCount) * 100) + "%";
      $("preloadText").textContent = "Loading slice " + (S.idx + 1) + "\u2026";
    }

    function decode(i, img) {
      if (img.gray) { frames[i] = { gray: img.gray, w: img.w, h: img.h, meta: se.slices[i], enh: null, enhKey: "", raw: null, rawKey: "" }; return; }
      const work = document.createElement("canvas");
      const wctx = work.getContext("2d", { willReadFrequently: true });
      work.width = img.naturalWidth || img.width; work.height = img.naturalHeight || img.height;
      wctx.drawImage(img, 0, 0);
      if (img.close) img.close();
      const px = wctx.getImageData(0, 0, work.width, work.height).data;
      const g = new Uint8Array(work.width * work.height);
      for (let p = 0, q = 0; p < g.length; p++, q += 4) g[p] = px[q];
      frames[i] = { gray: g, w: work.width, h: work.height, meta: se.slices[i], enh: null, enhKey: "", raw: null, rawKey: "" };
    }

    function pump() {
      if (token !== S.loadToken) return;
      while (active < CONC && queue.length) {
        const i = queue.shift();
        if (started.has(i)) continue;
        started.add(i);
        active++;
        const finish = (src) => {
          active--;
          if (token !== S.loadToken) return;
          if (src) decode(i, src);
          done++;
          if (i === S.idx || frames[S.idx]) requestDraw();
          showTargetLoading();
          pump();
        };
        const sl = se.slices[i];
        if (sl._gray) { Promise.resolve().then(() => finish({ gray: sl._gray, w: sl.width, h: sl.height })); }
        else if (S.localSource) {
          S.localSource.get(sl.file).then((blob) => createImageBitmap(blob)).then((bmp) => finish(bmp), () => finish(null));
        } else {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => finish(img);
          img.onerror = () => finish(null);
          img.src = "./" + sl.file;
        }
      }
    }

    function enqueue(i, front) {
      if (i < 0 || i >= se.sliceCount || started.has(i) || queue.includes(i)) {
        if (front && queue.includes(i)) {
          queue.splice(queue.indexOf(i), 1);
          queue.unshift(i);
        }
        return;
      }
      if (front) queue.unshift(i); else queue.push(i);
    }

    const target = Math.max(0, Math.min(se.sliceCount - 1, S.idx));
    enqueue(target, true);
    for (let i = 0; i < se.sliceCount; i++) {
      if (i !== target && sliceHasAnn(i)) enqueue(i, false);
    }
    for (let d = 1; d < se.sliceCount; d++) {
      enqueue(target - d, false);
      enqueue(target + d, false);
    }
    S.prioritizeSlice = (i) => {
      if (token !== S.loadToken) return;
      enqueue(i, true);
      showTargetLoading();
      pump();
    };
    showTargetLoading();
    pump();
  }

  // ---------- processing ----------
  function boxBlur3(src, w, h) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const r = y * w;
      for (let x = 0; x < w; x++) {
        const a = src[r + (x > 0 ? x - 1 : 0)], b = src[r + x], c = src[r + (x < w - 1 ? x + 1 : w - 1)];
        tmp[r + x] = (a + b + c) / 3;
      }
    }
    for (let y = 0; y < h; y++) {
      const ym = (y > 0 ? y - 1 : 0) * w, y0 = y * w, yp = (y < h - 1 ? y + 1 : h - 1) * w;
      for (let x = 0; x < w; x++) out[y0 + x] = (tmp[ym + x] + tmp[y0 + x] + tmp[yp + x]) / 3;
    }
    return out;
  }

  const toneKey = () => S.brightness + "|" + S.contrast + "|" + (S.invert ? 1 : 0);

  function rawImage(fr) {
    const key = toneKey();
    if (fr.raw && fr.rawKey === key) return fr.raw;
    const n = fr.w * fr.h, t = S.tone;
    const id = fr.raw || new ImageData(fr.w, fr.h);
    const d = id.data, g = fr.gray;
    for (let p = 0, q = 0; p < n; p++, q += 4) { const v = t[g[p]]; d[q] = v; d[q + 1] = v; d[q + 2] = v; d[q + 3] = 255; }
    fr.raw = id; fr.rawKey = key;
    return id;
  }

  function enhancedImage(fr) {
    const key = toneKey() + "|" + S.palette + "|" + S.color + "|" + S.clarity;
    if (fr.enh && fr.enhKey === key) return fr.enh;
    const n = fr.w * fr.h, t = S.tone, w = fr.w, h = fr.h;
    const base = new Uint8Array(n);
    for (let p = 0; p < n; p++) base[p] = t[fr.gray[p]];
    let v = base;
    const cl = CLARITY[S.clarity];
    if (cl) {
      const blur = boxBlur3(base, w, h);
      const den = new Float32Array(n);
      for (let p = 0; p < n; p++) den[p] = base[p] + (blur[p] - base[p]) * cl.denoise;
      const blur2 = boxBlur3(den, w, h);
      v = new Uint8Array(n);
      for (let p = 0; p < n; p++) v[p] = Math.max(0, Math.min(255, Math.round(den[p] + cl.sharp * (den[p] - blur2[p]))));
    }
    const lut = S.luts[S.palette], a = S.color, ia = 1 - a;
    const id = fr.enh || new ImageData(w, h);
    const d = id.data;
    for (let p = 0, q = 0; p < n; p++, q += 4) {
      const g = v[p], l = g * 3;
      d[q] = ia * g + a * lut[l];
      d[q + 1] = ia * g + a * lut[l + 1];
      d[q + 2] = ia * g + a * lut[l + 2];
      d[q + 3] = 255;
    }
    fr.enh = id; fr.enhKey = key;
    return id;
  }

  // offscreen canvases holding processed pixels at native size
  const offEnh = document.createElement("canvas"), offRaw = document.createElement("canvas");
  const panes = {
    enh: { el: $("paneEnh"), cv: $("cvEnh") },
    raw: { el: $("paneRaw"), cv: $("cvRaw") },
  };

  function visiblePanes() {
    if (S.layout !== "single") return ["enh", "raw"];
    return [S.single === "raw" ? "raw" : "enh"];
  }

  function fitTransform(fr, cw, ch) {
    const fit = Math.min(cw / fr.w, ch / fr.h);
    const s = fit * S.zoom;
    return { s, ox: (cw - fr.w * s) / 2 + S.panX, oy: (ch - fr.h * s) / 2 + S.panY };
  }

  let drawQueued = false;
  function requestDraw() { if (!drawQueued) { drawQueued = true; requestAnimationFrame(() => { drawQueued = false; draw(); }); } }

  function sizeCanvas(cv) {
    const r = cv.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return { w, h, dpr };
  }

  function draw() {
    const vis = visiblePanes();
    panes.enh.el.hidden = !vis.includes("enh");
    panes.raw.el.hidden = !vis.includes("raw");
    const fr = S.frames[S.idx];
    for (const k of vis) {
      const cv = panes[k].cv, ctx = cv.getContext("2d");
      const { w, h } = sizeCanvas(cv);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      if (!fr) continue;
      const id = k === "enh" ? enhancedImage(fr) : rawImage(fr);
      const off = k === "enh" ? offEnh : offRaw;
      if (off.width !== fr.w || off.height !== fr.h) { off.width = fr.w; off.height = fr.h; }
      off.getContext("2d").putImageData(id, 0, 0);
      const T = fitTransform(fr, w, h);
      ctx.imageSmoothingEnabled = T.s < 1 ? true : S.zoom < 2.5 ? true : false;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(off, T.ox, T.oy, fr.w * T.s, fr.h * T.s);
    }
    if (fr && S.hover) drawCrosshair(fr, vis);
    if (fr) { hotspotAt(fr); drawHotspots(fr, vis); }
    for (const k of ["enh", "raw"]) panes[k].cv.classList.toggle("hotspot-hover", !!(S.hover && S.hover.pane === k && S.hoverHotspot));
    renderFindings();
    updateHud(fr);
    updateInspector(fr);
  }

  function clientToImage(fr, cv, cx, cy) {
    const r = cv.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const x = (cx - r.left) * dpr, y = (cy - r.top) * dpr;
    const T = fitTransform(fr, cv.width, cv.height);
    return { x: (x - T.ox) / T.s, y: (y - T.oy) / T.s };
  }

  function drawCrosshair(fr, vis) {
    const src = panes[S.hover.pane];
    if (!src || src.el.hidden) return;
    const p = clientToImage(fr, src.cv, S.hover.x, S.hover.y);
    if (p.x < 0 || p.y < 0 || p.x >= fr.w || p.y >= fr.h) { S.hoverPoint = null; return; }
    S.hoverPoint = p;
    for (const k of vis) {
      const cv = panes[k].cv, ctx = cv.getContext("2d");
      const T = fitTransform(fr, cv.width, cv.height);
      const x = T.ox + (Math.floor(p.x) + 0.5) * T.s, y = T.oy + (Math.floor(p.y) + 0.5) * T.s;
      const gap = Math.max(6, T.s * 4);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 214, 120, 0.85)"; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(x - gap, Math.round(y) + 0.5);
      ctx.moveTo(x + gap, Math.round(y) + 0.5); ctx.lineTo(cv.width, Math.round(y) + 0.5);
      ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, y - gap);
      ctx.moveTo(Math.round(x) + 0.5, y + gap); ctx.lineTo(Math.round(x) + 0.5, cv.height);
      ctx.stroke();
      ctx.restore();
    }
  }

  function stackLabel(se, i) {
    if (!se.stacks || !se.stacks.length) return "";
    const n = i + 1;
    const k = se.stacks.findIndex((st) => n >= st.start && n <= st.end);
    if (k < 0) return "";
    return " \u00b7 stack " + (k + 1) + "/" + se.stacks.length + " (" + se.stacks[k].plane + ")";
  }

  function updateHud(fr) {
    const hud = $("hud");
    hud.hidden = false;
    hud.classList.remove("hidden");
    if (!S.series || !S.study) return;
    const se = S.series, sl = se.slices[S.idx];
    const loc = sl && sl.location !== null && sl.location !== undefined ? sl.location.toFixed(1) + " mm" : "n/a";
    const thk = sl && sl.thickness !== null && sl.thickness !== undefined ? sl.thickness.toFixed(1) + " mm" : "n/a";
    const summary = [
      studyLabel(S.study) + (S.study.date ? " \u00b7 " + S.study.date : ""),
      "Series " + se.number + ": " + se.description + " \u00b7 " + (sl ? sl.plane : se.plane),
      "Slice " + (S.idx + 1) + " / " + se.sliceCount + stackLabel(se, S.idx),
      "Location " + loc + " \u00b7 Thickness " + thk,
      S.fps + " fps \u00b7 " + ({ loop: "Loop", bounce: "Bounce", once: "Once" })[S.mode] + " \u00b7 Zoom " + Math.round(S.zoom * 100) + "%",
    ].join("   |   ");
    const presetName = PRESET_NAMES[seriesPresetId(S.series)] || paletteLabel(S.palette);
    const autoText = S.autoPreset ? "Auto · " + presetName : "Manual · " + paletteLabel(S.palette);
    const rows = [
      ["Study", studyLabel(S.study)],
      ["Date", S.study.date || "n/a"],
      ["Series", String(se.number)],
      ["Description", se.description || "n/a"],
      ["Sequence", se.sequenceLabel || se.sequence || "n/a"],
      ["Plane", (sl && sl.plane) || se.plane || "n/a"],
      ["Slice", (S.idx + 1) + " / " + se.sliceCount + stackLabel(se, S.idx)],
      ["Location", loc],
      ["Thickness", thk],
      ["Playback", S.fps + " fps · " + ({ loop: "Loop", bounce: "Bounce", once: "Once" })[S.mode]],
      ["Zoom", Math.round(S.zoom * 100) + "%"],
      ["Color", autoText],
    ];
    hud.textContent = "";
    if (S.hudExpanded) {
      hud.classList.add("expanded");
      const list = document.createElement("dl");
      list.className = "hud-details";
      for (const [k, v] of rows) {
        const dt = document.createElement("dt"); dt.textContent = k;
        const dd = document.createElement("dd"); dd.textContent = v;
        list.append(dt, dd);
      }
      hud.appendChild(list);
    } else {
      hud.classList.remove("expanded");
      const line = document.createElement("span");
      line.className = "hud-summary";
      line.textContent = summary;
      const chev = document.createElement("span");
      chev.className = "hud-chev";
      chev.setAttribute("aria-hidden", "true");
      chev.textContent = " ▾";
      hud.append(line, chev);
    }
    hud.setAttribute("aria-expanded", String(!!S.hudExpanded));
    $("sliceReadout").textContent = "Slice " + (S.idx + 1) + " / " + se.sliceCount;
  }

  function outsideAirMask(fr) {
    if (fr.airMask && fr.airMask.length === fr.w * fr.h) return fr.airMask;
    const w = fr.w, h = fr.h, g = fr.gray;
    const mask = new Uint8Array(w * h);
    const thresh = 18;
    const stack = [];
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x;
      if (mask[i] || g[i] > thresh) return;
      mask[i] = 1;
      stack.push(i);
    };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) {
      const i = stack.pop();
      const x = i % w, y = (i - x) / w;
      push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
    }
    fr.airMask = mask;
    return mask;
  }
  function cleanLabelText(text) {
    return String(text || "").replace(/\[[^\]]*(?:AI|flagged because)[^\]]*\]\s*/gi, "").replace(/\s{2,}/g, " ").trim();
  }

  function updateInspector(fr) {
    const hint = $("inspHint"), body = $("inspBody");
    if (!fr || !S.hover || !S.hoverPoint) {
      const orient = orientationText();
      hint.textContent = (orient ? orient + "  ·  " : "") + "Hover over either image to inspect a point · synced crosshair";
      hint.hidden = false; body.hidden = true; return;
    }
    const x = Math.floor(S.hoverPoint.x), y = Math.floor(S.hoverPoint.y);
    const g = fr.gray, w = fr.w, h = fr.h;
    const v = g[y * w + x];
    let sum = 0, cnt = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h) { sum += g[yy * w + xx]; cnt++; }
    }
    const avg = Math.round(sum / cnt);
    const se = S.series;
    const table = SIGNAL[se.sequence] || SIGNAL.mri;
    const desc = (table.find((r) => avg <= r[0]) || table[table.length - 1])[1];
    body.textContent = "";
    const add = (label, val, cls) => { const s = document.createElement("span"); if (label) s.append(label + " "); const b = document.createElement("b"); if (cls) b.className = cls; b.textContent = val; s.appendChild(b); body.appendChild(s); };
    const orient = orientationText();
    if (orient) {
      const os = document.createElement("span"); os.className = "insp-orient"; os.textContent = orient; body.appendChild(os);
    }
    const anat = anatomyAt(fr);
    if (anat) {
      const box = document.createElement("span"); box.className = "insp-anatomy";
      const b = document.createElement("b"); b.textContent = "Anatomy / Level: " + (cleanLabelText(anat.label) || "structure"); box.appendChild(b);
      if (isAiSource(anat.source) || /\[AI\]/i.test(String(anat.label || ""))) {
        const pill = document.createElement("span"); pill.className = "ai-pill"; pill.textContent = "AI"; pill.title = "Anatomy landmark added by AI";
        box.appendChild(pill);
      }
      const ad = cleanLabelText(anat.description);
      if (ad) box.appendChild(document.createTextNode(" — " + ad));
      if (anat.source_ref) { const sr = document.createElement("span"); sr.className = "src"; sr.textContent = "Source: " + anat.source_ref; box.appendChild(sr); }
      body.appendChild(box);
    }
    const quietFinding = !!S.hoverHotspot;
    if (!quietFinding) {
      add("Pixel", "(" + x + ", " + y + ")");
      add("Intensity", v + " / 255");
      add("3\u00d73 avg", String(avg));
      if (!anat) {
        const air = outsideAirMask(fr);
        if (air[y * w + x]) add("", "Outside body / background air", "sig");
        else add(se.sequenceLabel + ":", desc, "sig");
      }
    }
    if (S.hoverHotspot) {
      const h = S.hoverHotspot;
      const box = document.createElement("span"); box.className = "insp-hotspot sev-" + h.severity;
      const b = document.createElement("b"); b.textContent = h.label || "Finding"; box.appendChild(b);
      const raw = rawHotspotById(h.id) || h;
      const t = findingTexts(raw, h.description || "");
      const bits = [];
      if (t.clinical && voiceShows("clinical")) bits.push("Clinical: " + t.clinical);
      if (t.plain && voiceShows("plain")) bits.push("Plain English: " + t.plain);
      const hd = bits.length ? bits.join("  ") : cleanLabelText(h.description);
      if (hd) box.appendChild(document.createTextNode(" \u2014 " + hd));
      if (h.source_ref) { const sr = document.createElement("span"); sr.className = "src"; sr.textContent = "Source: " + h.source_ref; box.appendChild(sr); }
      body.insertBefore(box, body.firstChild);
    }
    if (!quietFinding) {
      const note = document.createElement("span"); note.className = "note"; note.textContent = "Sequence-based signal guide (not a clinical diagnosis)"; body.appendChild(note);
    }
    hint.hidden = true; body.hidden = false;
  }

  // ---------- playback ----------
  function setPlaying(on) {
    S.playing = on && S.series && S.series.sliceCount > 1;
    if (S.playing && S.mode === "once" && S.idx >= S.series.sliceCount - 1) { S.idx = 0; S.dir = 1; }
    S.lastTick = performance.now(); S.acc = 0;
    const b = $("playBtn"); b.innerHTML = S.playing ? "&#10074;&#10074; Pause" : "&#9654; Play"; b.setAttribute("aria-pressed", String(S.playing));
    if (S.playing) requestAnimationFrame(tick);
    requestDraw();
  }
  function tick(now) {
    if (!S.playing) return;
    const dt = now - S.lastTick; S.lastTick = now;
    S.acc += dt;
    const step = 1000 / S.fps;
    let changed = false;
    while (S.acc >= step) { S.acc -= step; if (!advance()) break; changed = true; }
    if (changed) requestDraw();
    if (S.playing) requestAnimationFrame(tick);
  }
  function advance() {
    if (S.loopFindings) {
      const m = markedSetForActive();
      if (m.length) {
        let pos = m.indexOf(S.idx);
        if (pos < 0) { const nxt = m.find((i) => i > S.idx); setIndex(nxt !== undefined ? nxt : m[0], true); return true; }
        if (m.length === 1) { if (S.mode === "once") { setPlaying(false); return false; } return true; }
        let np = pos + S.dir;
        if (S.mode === "loop") { np = (np + m.length) % m.length; }
        else if (S.mode === "bounce") { if (np >= m.length) { S.dir = -1; np = m.length - 2; } else if (np < 0) { S.dir = 1; np = 1; } }
        else { if (np >= m.length) { setPlaying(false); return false; } if (np < 0) np = 0; }
        setIndex(m[np], true);
        return true;
      }
    }
    const n = S.series.sliceCount;
    let i = S.idx + S.dir;
    if (S.mode === "loop") { if (i >= n) i = 0; if (i < 0) i = n - 1; }
    else if (S.mode === "bounce") { if (i >= n) { S.dir = -1; i = n - 2; } else if (i < 0) { S.dir = 1; i = 1; } i = Math.max(0, Math.min(n - 1, i)); }
    else { if (i >= n) { setPlaying(false); return false; } if (i < 0) i = 0; }
    setIndex(i, true);
    return true;
  }
  function setIndex(i, keepPlaying) {
    if (!S.series) return;
    closeHotspotPopup();
    const n = S.series.sliceCount;
    S.idx = Math.max(0, Math.min(n - 1, i));
    if (S.prioritizeSlice && !S.frames[S.idx]) S.prioritizeSlice(S.idx);
    $("scrub").value = String(S.idx + 1);
    renderReviewHighlight();
    if (!keepPlaying && S.playing) S.acc = 0;
    requestDraw();
  }
  function stepBy(d) { if (!S.series) return; const n = S.series.sliceCount; let i = S.idx + d; if (i >= n) i = S.mode === "once" ? n - 1 : 0; if (i < 0) i = S.mode === "once" ? 0 : n - 1; setIndex(i); }

  // ---------- view ----------
  function setZoom(z, anchor) {
    z = Math.max(0.5, Math.min(4, z));
    if (anchor) {
      // keep the image point under the cursor fixed
      const fr = S.frames[S.idx];
      const pane = panes[anchor.pane];
      if (fr && pane) {
        const before = clientToImage(fr, pane.cv, anchor.x, anchor.y);
        S.zoom = z;
        const after = clientToImage(fr, pane.cv, anchor.x, anchor.y);
        const dpr = window.devicePixelRatio || 1;
        const T = fitTransform(fr, pane.cv.width, pane.cv.height);
        S.panX += (after.x - before.x) * T.s / 1; S.panY += (after.y - before.y) * T.s / 1;
        void dpr;
      } else S.zoom = z;
    } else S.zoom = z;
    if (S.zoom <= 1) { S.panX = 0; S.panY = 0; }
    $("zoom").value = String(Math.round(S.zoom * 100));
    $("zoomOut2").textContent = Math.round(S.zoom * 100) + "%";
    requestDraw();
  }
  function resetView() { S.panX = 0; S.panY = 0; setZoom(1); }

  function setLayout(l) {
    S.layout = l;
    const vp = $("viewport");
    vp.classList.remove("layout-side", "layout-stack", "layout-single");
    vp.classList.add("layout-" + l);
    document.body.classList.toggle("single-mode", l === "single");
    for (const b of document.querySelectorAll("[data-layout]")) b.setAttribute("aria-pressed", String(b.dataset.layout === l));
    requestDraw();
  }

  function updateEnhLabel() {
    const pal = paletteLabel(S.palette);
    const pct = Math.round(S.color * 100);
    $("labelEnh").textContent = pct === 0 ? "Enhanced \u00b7 Grayscale, Clarity " + S.clarity[0].toUpperCase() + S.clarity.slice(1) + " (Visual Aid)" : "Enhanced \u00b7 Subtle Color " + pal + " " + pct + "% (Visual Aid)";
  }

  function setFps(v) {
    v = Math.max(0.25, Math.min(20, Math.round(v * 4) / 4));
    S.fps = v; $("fps").value = String(v); $("fpsOut").textContent = v + " fps";
    if ($("fpsOutBar")) $("fpsOutBar").textContent = v + " fps";
    for (const c of $("fpsPresets").children) c.setAttribute("aria-pressed", String(Number(c.dataset.fps) === v));
    requestDraw();
  }

  function visualPresetMatches(p) {
    if (p.palette && S.palette !== p.palette) return false;
    return Math.round(S.color * 100) === p.color && S.clarity === p.clarity && S.brightness === p.brightness && S.contrast === p.contrast;
  }
  const PRESET_NAMES = { sepia: "Warm Sepia", spine: "Spine Detail", cividis: "Blue-Gold (Colorblind-Safe)", fluid: "Fluid / Cyst", metalblue: "Cobalt Glow", batlow: "Ocean-Sand (Tissue)" };
  function seriesPresetId(se) {
    if (!se) return "sepia";
    const text = [se.description, se.sequence, se.sequenceLabel].map((x) => String(x || "")).join(" ");
    if (/\b(STIR|POST|FS|FAT|SPAIR|DIXON|CONTRAST)\b|\+C\b/i.test(text) || se.sequence === "stir" || se.sequence === "t1post") return "fluid";
    if (se.sequence === "scout" || /SURVEY|SCOUT|LOCALIZER/i.test(text)) return "sepia";
    if (se.sequence === "t1" || se.sequence === "t2" || /\b(T1|T2|TSE|FSE)\b/i.test(text)) return "spine";
    return "sepia";
  }
  function syncVisualPresets() {
    for (const b of document.querySelectorAll("[data-vpreset]")) b.setAttribute("aria-pressed", String(visualPresetMatches(VISUAL_PRESETS[b.dataset.vpreset])));
    const auto = $("autoPresetBtn");
    if (auto) {
      auto.setAttribute("aria-pressed", String(!!S.autoPreset));
      const picked = PRESET_NAMES[seriesPresetId(S.series)] || "";
      auto.textContent = S.autoPreset && picked ? "Auto \u00b7 " + picked : "Auto";
      auto.title = S.autoPreset ? "Auto preset is on: " + picked + " for this series" : "Turn Auto preset back on for the current series";
    }
  }
  function applyAutoPreset() {
    applyVisualPreset(seriesPresetId(S.series));
  }
  function disableAutoPreset() {
    if (!S.autoPreset) return;
    S.autoPreset = false;
    syncVisualPresets();
  }
  function applyVisualPreset(id) {
    const p = VISUAL_PRESETS[id];
    if (!p) return;
    if (p.palette) { S.palette = p.palette; $("palette").value = p.palette; }
    S.color = p.color / 100;
    for (const id2 of ["colorStrength", "colorStrengthBar"]) if ($(id2)) $(id2).value = String(p.color);
    for (const id2 of ["colorOut", "colorOutBar"]) if ($(id2)) $(id2).textContent = p.color + "%";
    S.clarity = p.clarity;
    for (const o of document.querySelectorAll("[data-clarity]")) o.setAttribute("aria-pressed", String(o.dataset.clarity === p.clarity));
    setTone(p.brightness, p.contrast);
    updateEnhLabel();
    syncVisualPresets();
  }

  function setTone(b, c) {
    S.brightness = b; S.contrast = c;
    $("brightness").value = String(b); $("contrast").value = String(c);
    $("brightOut").textContent = String(b); $("contrastOut").textContent = String(c);
    buildTone(); syncVisualPresets(); requestDraw();
  }

  // ---------- sidebar width ----------
  const SIDEBAR_KEY = "atlasMriSidebarWidth";
  const SIDEBAR_DEFAULT = 240;
  function sidebarMax() { return Math.max(220, Math.min(560, Math.round(window.innerWidth * 0.45))); }
  let sidebarDesired = SIDEBAR_DEFAULT;
  function setSidebarWidth(w, save) {
    sidebarDesired = Math.round(Math.max(220, Math.min(560, w)));
    const shown = Math.round(Math.max(220, Math.min(sidebarMax(), sidebarDesired)));
    document.documentElement.style.setProperty("--sidebar-w", shown + "px");
    const h = $("sidebarResizer");
    if (h) h.setAttribute("aria-valuenow", String(shown));
    if (save) { try { localStorage.setItem(SIDEBAR_KEY, String(sidebarDesired)); } catch (e) { /* storage unavailable */ } }
    requestDraw();
    return shown;
  }
  function initSidebarResize() {
    const handle = $("sidebarResizer");
    const panel = $("seriesPanel");
    if (!handle || !panel) return;
    let saved = NaN;
    try { saved = Number(localStorage.getItem(SIDEBAR_KEY)); } catch (e) { saved = NaN; }
    setSidebarWidth(isFinite(saved) && saved > 0 ? saved : SIDEBAR_DEFAULT, false);
    let drag = null;
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, w: panel.getBoundingClientRect().width };
      handle.setPointerCapture(e.pointerId);
      document.body.classList.add("sidebar-resizing");
      e.preventDefault();
    });
    handle.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      setSidebarWidth(drag.w + (e.clientX - drag.x), false);
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      drag = null;
      document.body.classList.remove("sidebar-resizing");
      setSidebarWidth(sidebarDesired, true);
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("dblclick", () => {
      setSidebarWidth(SIDEBAR_DEFAULT, false);
      try { localStorage.removeItem(SIDEBAR_KEY); } catch (e) { /* ignore */ }
    });
    handle.addEventListener("keydown", (e) => {
      const cur = panel.getBoundingClientRect().width;
      if (e.key === "ArrowLeft") { setSidebarWidth(cur - 16, true); e.preventDefault(); }
      if (e.key === "ArrowRight") { setSidebarWidth(cur + 16, true); e.preventDefault(); }
    });
    window.addEventListener("resize", () => setSidebarWidth(sidebarDesired, false));
  }

  // ---------- events ----------
  const VOICE_KEY = "atlasMriVoiceMode";
  function syncVoiceButtons() {
    for (const b of document.querySelectorAll("[data-voice]")) b.setAttribute("aria-pressed", String(b.dataset.voice === S.voiceMode));
  }
  function setVoiceMode(mode, save) {
    S.voiceMode = ["clinical", "plain", "both"].includes(mode) ? mode : "both";
    syncVoiceButtons();
    if (save) { try { localStorage.setItem(VOICE_KEY, S.voiceMode); } catch (e) { /* storage unavailable */ } }
    renderFindings();
    if (S.popupHotspot && $("hotspotPopup") && !$("hotspotPopup").hidden) openHotspotPopup(S.popupHotspot);
    requestDraw();
  }
  function initVoiceMode() {
    let saved = "both";
    try { saved = localStorage.getItem(VOICE_KEY) || "both"; } catch (e) { saved = "both"; }
    setVoiceMode(saved, false);
    for (const b of document.querySelectorAll("[data-voice]")) b.addEventListener("click", () => setVoiceMode(b.dataset.voice, true));
  }
  function initMoreMenu() {
    const btn = $("moreBtn"), menu = $("topbarMore");
    if (!btn || !menu) return;
    const setOpen = (open) => { menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!menu.classList.contains("open")); });
    document.addEventListener("pointerdown", (e) => { if (menu.classList.contains("open") && !e.target.closest("#topbarMore, #moreBtn")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) setOpen(false); });
    menu.addEventListener("click", (e) => { if (e.target.closest("button") && window.innerWidth <= 768) setOpen(false); });
  }

  function bind() {
    $("playBtn").addEventListener("click", () => setPlaying(!S.playing));
    $("prevBtn").addEventListener("click", () => stepBy(-1));
    $("nextBtn").addEventListener("click", () => stepBy(1));
    $("scrub").addEventListener("input", (e) => setIndex(Number(e.target.value) - 1));
    for (const b of document.querySelectorAll("[data-mode]")) b.addEventListener("click", () => {
      S.mode = b.dataset.mode; S.dir = 1;
      for (const o of document.querySelectorAll("[data-mode]")) o.setAttribute("aria-pressed", String(o === b));
      requestDraw();
    });
    for (const c of $("fpsPresets").children) c.addEventListener("click", () => setFps(Number(c.dataset.fps)));
    $("fps").addEventListener("input", (e) => setFps(Number(e.target.value)));
    for (const b of document.querySelectorAll("[data-layout]")) b.addEventListener("click", () => setLayout(b.dataset.layout));
    for (const b of document.querySelectorAll("[data-single]")) b.addEventListener("click", () => {
      S.single = b.dataset.single;
      for (const o of document.querySelectorAll("[data-single]")) o.setAttribute("aria-pressed", String(o === b));
      requestDraw();
    });
    $("palette").addEventListener("change", (e) => { disableAutoPreset(); S.palette = e.target.value; updateEnhLabel(); syncVisualPresets(); requestDraw(); });
    for (const b of document.querySelectorAll("[data-vpreset]")) b.addEventListener("click", () => { disableAutoPreset(); applyVisualPreset(b.dataset.vpreset); });
    $("autoPresetBtn").addEventListener("click", () => { S.autoPreset = true; applyAutoPreset(); });
    syncVisualPresets();
    $("colorStrength").addEventListener("input", (e) => { disableAutoPreset(); S.color = Number(e.target.value) / 100; $("colorOut").textContent = e.target.value + "%";
      if ($("colorStrengthBar")) $("colorStrengthBar").value = e.target.value;
      if ($("colorOutBar")) $("colorOutBar").textContent = e.target.value + "%"; updateEnhLabel(); syncVisualPresets(); requestDraw(); });
    for (const b of document.querySelectorAll("[data-clarity]")) b.addEventListener("click", () => {
      disableAutoPreset();
      S.clarity = b.dataset.clarity;
      for (const o of document.querySelectorAll("[data-clarity]")) o.setAttribute("aria-pressed", String(o === b));
      updateEnhLabel(); syncVisualPresets(); requestDraw();
    });
    $("brightness").addEventListener("input", (e) => { disableAutoPreset(); setTone(Number(e.target.value), S.contrast); });
    $("contrast").addEventListener("input", (e) => { disableAutoPreset(); setTone(S.brightness, Number(e.target.value)); });
    for (const b of document.querySelectorAll("[data-preset]")) b.addEventListener("click", () => {
      disableAutoPreset();
      const p = b.dataset.preset;
      if (p === "default") setTone(0, 0);
      if (p === "crisp") setTone(4, 18);
      if (p === "high") setTone(0, 40);
    });
    $("invertBtn").addEventListener("click", () => { S.invert = !S.invert; $("invertBtn").setAttribute("aria-pressed", String(S.invert)); buildTone(); requestDraw(); });
    $("zoom").addEventListener("input", (e) => setZoom(Number(e.target.value) / 100));
    $("zoomIn").addEventListener("click", () => setZoom(S.zoom + 0.25));
    $("zoomOut").addEventListener("click", () => setZoom(S.zoom - 0.25));
    $("resetView").addEventListener("click", resetView);
    const toggleFindings = () => { S.findings = !S.findings; $("findingsBtn").setAttribute("aria-pressed", String(S.findings)); requestDraw(); };
    $("findingsBtn").addEventListener("click", toggleFindings);
    S.toggleFindings = toggleFindings;
    for (const b of document.querySelectorAll("[data-side]")) b.addEventListener("click", () => setSide(b.dataset.side));
    for (const b of document.querySelectorAll("[data-review-filter]")) b.addEventListener("click", () => {
      S.reviewFilter = b.dataset.reviewFilter;
      for (const o of document.querySelectorAll("[data-review-filter]")) o.setAttribute("aria-pressed", String(o === b));
      renderReviewList();
    });
    $("loopFindingsBtn").addEventListener("click", () => { S.loopFindings = !S.loopFindings; S.dir = 1; updateFindingControls(); snapToMarked(); requestDraw(); });
    $("padFindings").addEventListener("change", (e) => { S.padFindings = e.target.checked; updateFindingControls(); requestDraw(); });
    $("prevFindingSkip").addEventListener("click", () => skipFindingSlice(-1));
    $("nextFindingSkip").addEventListener("click", () => skipFindingSlice(1));
    $("prevFindingBtn").addEventListener("click", () => stepFinding(-1));
    $("nextFindingBtn").addEventListener("click", () => stepFinding(1));
    initVoiceMode();
    initMoreMenu();
    const hudEl = $("hud");
    const toggleHudDetails = () => { S.hudExpanded = !S.hudExpanded; requestDraw(); };
    hudEl.addEventListener("pointerdown", (e) => { e.stopPropagation(); });
    hudEl.addEventListener("mousedown", (e) => { e.stopPropagation(); });
    hudEl.addEventListener("click", (e) => { e.stopPropagation(); toggleHudDetails(); });
    hudEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); toggleHudDetails(); }
    });
    $("fsBtn").addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); });
    const setSidebar = (collapsed) => {
      document.body.classList.toggle("series-collapsed", collapsed);
      const t = $("seriesToggle");
      t.setAttribute("aria-expanded", String(!collapsed));
      t.innerHTML = collapsed ? "&#187;" : "&#171;";
      requestDraw();
    };
    S.toggleSidebar = () => setSidebar(!document.body.classList.contains("series-collapsed"));
    $("seriesToggle").addEventListener("click", () => S.toggleSidebar());
    initSidebarResize();
    if (window.innerWidth <= 980) setSidebar(true);

    // Adjust drawer
    const setAdjust = (open) => {
      $("adjustDrawer").hidden = !open;
      if (!open) clearFloatedPopup($("adjustDrawer"));
      $("adjustBtn").setAttribute("aria-expanded", String(open));
      $("adjustBtnTop").setAttribute("aria-expanded", String(open));
    };
    const toggleAdjust = () => setAdjust($("adjustDrawer").hidden);
    $("adjustBtn").addEventListener("click", toggleAdjust);
    $("adjustBtnTop").addEventListener("click", toggleAdjust);
    $("adjustClose").addEventListener("click", () => setAdjust(false));
    $("colorStrengthBar").addEventListener("input", (e) => { disableAutoPreset();
      $("colorStrength").value = e.target.value;
      $("colorStrength").dispatchEvent(new Event("input"));
    });

    // Findings details overlay
    const setDetails = (open) => {
      $("findingsBody").hidden = !open;
      $("findingsDetailsBtn").setAttribute("aria-expanded", String(open));
      $("findingsDetailsBtn").innerHTML = open ? "Details &#9652;" : "Details &#9662;";
    };
    $("findingsDetailsBtn").addEventListener("click", () => setDetails($("findingsBody").hidden));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { setAdjust(false); setDetails(false); closeHotspotPopup(); if (S.hudExpanded) { S.hudExpanded = false; requestDraw(); } }
    });
    document.addEventListener("pointerdown", (e) => {
      if (!$("adjustDrawer").hidden && !e.target.closest("#adjustDrawer, #adjustBtn, #adjustBtnTop")) setAdjust(false);
      if (!$("findingsBody").hidden && !e.target.closest("#findingsCard")) setDetails(false);
      const pop = $("hotspotPopup");
      if (pop && !pop.hidden && !e.target.closest("#hotspotPopup") && !e.target.closest("#cvEnh, #cvRaw") && !e.target.closest("#voiceMode")) closeHotspotPopup();
    });
    if ($("hotspotPopupClose")) $("hotspotPopupClose").addEventListener("click", (e) => { e.stopPropagation(); closeHotspotPopup(); });
    initPopupDrag($("hotspotPopup"), ".hotspot-popup-head");
    initPopupDrag($("adjustDrawer"), ".adjust-head");
    window.addEventListener("resize", () => {
      for (const id of ["hotspotPopup", "adjustDrawer"]) {
        const pop = $(id);
        if (pop && pop.dataset.floated === "1" && !pop.hidden) {
          const r = pop.getBoundingClientRect();
          floatPopupTo(pop, r.left, r.top);
        }
      }
    });

    for (const k of ["enh", "raw"]) {
      const cv = panes[k].cv;
      cv.addEventListener("wheel", (e) => {
        e.preventDefault();
        if (S.playing) setPlaying(false);
        if (e.ctrlKey || e.metaKey) setZoom(S.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), { pane: k, x: e.clientX, y: e.clientY });
        else stepBy(e.deltaY > 0 ? 1 : -1);
        S.hover = { pane: k, x: e.clientX, y: e.clientY };
      }, { passive: false });
      let drag = null;
      cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, px: S.panX, py: S.panY, moved: false }; cv.setPointerCapture(e.pointerId); cv.classList.add("panning"); });
      cv.addEventListener("pointermove", (e) => {
        if (drag) {
          if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true;
          const dpr = window.devicePixelRatio || 1;
          S.panX = drag.px + (e.clientX - drag.x) * dpr; S.panY = drag.py + (e.clientY - drag.y) * dpr;
        }
        S.hover = { pane: k, x: e.clientX, y: e.clientY };
        requestDraw();
      });
      const end = (e) => {
        const was = drag;
        drag = null; cv.classList.remove("panning");
        if (!was || was.moved || !e || e.type === "pointercancel") return;
        const fr = S.frames[S.idx];
        if (!fr || !S.findings) return;
        const p = clientToImage(fr, cv, e.clientX, e.clientY);
        if (p.x < 0 || p.y < 0 || p.x >= fr.w || p.y >= fr.h) { closeHotspotPopup(); return; }
        const hs = hotspotsFor(S.idx);
        let best = null, bestD = Infinity;
        hs.forEach((h) => {
          const dx = (p.x / fr.w - h.x) * fr.w, dy = (p.y / fr.h - h.y) * fr.h;
          const d = Math.hypot(dx, dy) / Math.min(fr.w, fr.h);
          if (d <= h.radius * 1.15 && d < bestD) { bestD = d; best = h; }
        });
        if (best) openHotspotPopup(best);
        else closeHotspotPopup();
      };
      cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
      cv.addEventListener("pointerleave", () => { if (!drag) { S.hover = null; S.hoverPoint = null; requestDraw(); } });
      cv.addEventListener("dblclick", resetView);
    }

    window.addEventListener("keydown", (e) => {
      const t = e.target;
      const inField = t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA");
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " " || e.code === "Space") {
        if (t && (t.isContentEditable || ((t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA") && t.type !== "range"))) return;
        e.preventDefault();
        if (e.repeat) return;
        if (t && t.tagName === "BUTTON") t.blur();
        setPlaying(!S.playing);
        return;
      }
      if (inField && t.type === "range" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      switch (e.key) {
        case "ArrowRight": case "ArrowDown": e.preventDefault(); stepBy(1); break;
        case "ArrowLeft": case "ArrowUp": e.preventDefault(); stepBy(-1); break;
        case "+": case "=": setZoom(S.zoom + 0.25); break;
        case "-": case "_": setZoom(S.zoom - 0.25); break;
        case "r": case "R": resetView(); break;
        case "f": case "F": S.toggleFindings(); break;
        case "s": case "S": S.toggleSidebar(); break;
        case "[": stepFinding(-1); break;
        case "]": stepFinding(1); break;
        case "Home": setIndex(0); break;
        case "End": if (S.series) setIndex(S.series.sliceCount - 1); break;
      }
    });
    window.addEventListener("resize", requestDraw);
    if (window.ResizeObserver) new ResizeObserver(requestDraw).observe($("viewport"));
  }


  // ---------- Wave 2: ReportGlass portable workflow (offline, strict-CSP safe) ----------
  // Local files are decoded in memory (File.arrayBuffer / createImageBitmap) and drawn to canvas.
  // No blob: URLs, no network, no external scripts.
  const RG_PROMPT = "You are helping me review my own MRI or CT scan in ReportGlass, an offline medical image viewer. Visual aid only \u2014 not a medical device and not a diagnosis.\n\n## Rules\n- **My radiology report is the ground truth.** Do not invent findings, do not diagnose, do not give treatment advice, and do not make report wording sound more or less severe.\n- **Keep personal information out of your output.** Do not include any patient name, date of birth, ID number, address, phone, email, clinic/hospital name, or doctor name in your summary or JSON.\n- **Flag discrepancies plainly.** If the Findings and Impression sections of my report disagree on side, level, or severity, quote both sections verbatim instead of guessing which is right.\n- **Never guess slice circles.**\n  - If I only pasted my written report (no slice images attached), give me the structured summary below and set `\"hotspots\": []` in the JSON. Do **not** invent `x`/`y` coordinates.\n  - If I also shared slice images, place circles **only** on real reported findings that you can visibly confirm in the image (never on normal anatomy, negative checks, or air outside the body). On axial and coronal views, remember patient's right is on the viewer's left. Set `\"verified\": true` only after visually confirming each circle; otherwise set `\"verified\": false`.\n\n## What to give me\n1. **Plain-English + Clinical breakdown** of every finding in my report, keeping Clinical wording faithful to the report and Plain English warm, clear, and free of unexplained jargon.\n2. **Any Findings-vs-Impression mismatches** quoted by section, plus any items noted as normal or not visualized.\n3. **Neutral questions I can ask my doctor** about unclear wording or discrepancies (phrased as questions, not conclusions).\n4. **A valid `annotations.json` file (schema v2.0)** I can save and load in ReportGlass via **Open Study -> Load Findings**.\n\n## Exact `annotations.json` v2.0 format\nUse the study and series IDs from the Study Inventory below (or `\"study_1\"` / `\"1\"` if none is listed). Coordinates `x` and `y` are `0` to `1` from the top-left; `r` is the radius as a fraction of the shorter image side. Tag any AI-only anatomy label with `\"source\": \"ai_observation\"` and a short `\"flag_reason\"`.\n\n```json\n{\n  \"schema_version\": \"2.0\",\n  \"studies\": {\n    \"study_1\": {\n      \"series\": {\n        \"1\": {\n          \"5\": {\n            \"title\": \"Finding title (Plane Sequence)\",\n            \"summary\": \"Short neutral summary in the report's wording.\",\n            \"hotspots\": [\n              {\n                \"x\": 0.52,\n                \"y\": 0.62,\n                \"r\": 0.055,\n                \"label\": \"Short finding label\",\n                \"severity\": \"mild\",\n                \"source\": \"radiology_report\",\n                \"verified\": true,\n                \"featured\": true,\n                \"provider\": \"Exact clinical wording from the radiology report.\",\n                \"layman\": \"Warm, plain-English explanation without unexplained jargon.\",\n                \"source_quote\": \"Verbatim sentence from the radiology report.\"\n              }\n            ]\n          }\n        }\n      }\n    }\n  }\n}\n```\n\nEnd your reply with: *\"Visual aid for reviewing your own records, not a diagnosis. Confirm all findings with a qualified clinician.\"*";
  S.localSource = null;

  function rgToast(msg, ms) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(rgToast._t);
    rgToast._t = setTimeout(() => { t.hidden = true; }, ms || 3600);
  }
  function rgNotice(msg, kind) {
    const n = $("notice");
    if (!n) return;
    $("noticeText").textContent = msg;
    n.dataset.kind = kind || "warn";
    n.hidden = false;
  }
  function rgHideNotice() { const n = $("notice"); if (n) n.hidden = true; }
  function showWelcome() {
    $("emptyMsg").hidden = true;
    $("welcomeCard").hidden = false;
    $("preload").hidden = true;
  }
  function hideWelcome() { $("welcomeCard").hidden = true; }

  function studyLabel(st) {
    if (!st) return "";
    if (st.local) return (st.name || "Study") + (st.modality ? " " + st.modality : "");
    return st.name + " Spine MRI";
  }

  // ----- paths and entries -----
  function normPath(p) {
    const parts = [];
    for (const seg of String(p || "").replace(/\\/g, "/").split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") { parts.pop(); continue; }
      parts.push(seg);
    }
    return parts.join("/");
  }
  function baseName(p) { const n = normPath(p); const k = n.lastIndexOf("/"); return k < 0 ? n : n.slice(k + 1); }
  function dirName(p) { const n = normPath(p); const k = n.lastIndexOf("/"); return k < 0 ? "" : n.slice(0, k); }
  function extOf(p) { const b = baseName(p).toLowerCase(); const k = b.lastIndexOf("."); return k < 0 ? "" : b.slice(k + 1); }
  function fileEntry(path, file) { return { path: normPath(path), size: file.size, blob: () => Promise.resolve(file) }; }

  function entriesFromFileList(list) {
    const out = [];
    for (const f of Array.from(list || [])) out.push(fileEntry(f.webkitRelativePath || f.name, f));
    return out;
  }
  async function entriesFromDrop(dt) {
    const roots = [];
    const loose = [];
    for (const it of Array.from(dt.items || [])) {
      if (it.kind !== "file") continue;
      const en = it.webkitGetAsEntry ? it.webkitGetAsEntry() : null;
      if (en) roots.push(en); else { const f = it.getAsFile(); if (f) loose.push(f); }
    }
    if (!roots.length && !loose.length) return entriesFromFileList(dt.files);
    const out = entriesFromFileList(loose);
    const walk = async (en) => {
      if (en.isFile) {
        const f = await new Promise((res, rej) => en.file(res, rej));
        out.push(fileEntry(en.fullPath || en.name, f));
      } else if (en.isDirectory) {
        const reader = en.createReader();
        for (;;) {
          const batch = await new Promise((res, rej) => reader.readEntries(res, rej));
          if (!batch.length) break;
          for (const c of batch) await walk(c);
        }
      }
    };
    for (const r of roots) await walk(r);
    return out;
  }

  // ----- zero-dependency ZIP reader (stored + deflate via DecompressionStream) -----
  async function readZip(file, prefix) {
    const size = file.size;
    const tailLen = Math.min(size, 65557);
    const tail = new DataView(await file.slice(size - tailLen).arrayBuffer());
    let eocd = -1;
    for (let i = tailLen - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("not a readable .zip file");
    const count = tail.getUint16(eocd + 10, true);
    const cdSize = tail.getUint32(eocd + 12, true), cdOff = tail.getUint32(eocd + 16, true);
    if (count === 0xffff || cdOff === 0xffffffff) throw new Error("very large (zip64) archives are not supported; open the unzipped folder instead");
    const cd = new DataView(await file.slice(cdOff, cdOff + cdSize).arrayBuffer());
    const dec = new TextDecoder();
    const out = [];
    let p = 0, encrypted = 0;
    for (let k = 0; k < count && p + 46 <= cd.byteLength; k++) {
      if (cd.getUint32(p, true) !== 0x02014b50) break;
      const flags = cd.getUint16(p + 8, true), method = cd.getUint16(p + 10, true);
      const csize = cd.getUint32(p + 20, true), usize = cd.getUint32(p + 24, true);
      const nlen = cd.getUint16(p + 28, true), xlen = cd.getUint16(p + 30, true), clen = cd.getUint16(p + 32, true);
      const lho = cd.getUint32(p + 42, true);
      const name = dec.decode(new Uint8Array(cd.buffer, cd.byteOffset + p + 46, nlen));
      p += 46 + nlen + xlen + clen;
      if (name.endsWith("/") || /(^|\/)__[^/]*\//.test(name)) continue;
      if (flags & 1) { encrypted++; continue; }
      out.push({ path: normPath((prefix ? prefix + "/" : "") + name), size: usize, blob: zipEntryLoader(file, lho, csize, method) });
    }
    if (!out.length && encrypted) throw new Error("password-protected .zip files are not supported");
    return out;
  }
  function zipEntryLoader(file, lho, csize, method) {
    let cache = null;
    return () => cache || (cache = (async () => {
      const lh = new DataView(await file.slice(lho, lho + 30).arrayBuffer());
      if (lh.getUint32(0, true) !== 0x04034b50) throw new Error("damaged .zip entry");
      const start = lho + 30 + lh.getUint16(26, true) + lh.getUint16(28, true);
      const raw = file.slice(start, start + csize);
      if (method === 0) return raw;
      if (method === 8) {
        if (typeof DecompressionStream === "undefined") throw new Error("this browser cannot unzip; open the unzipped folder instead");
        return await new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();
      }
      throw new Error("unsupported .zip compression (method " + method + ")");
    })());
  }
  async function expandZips(entries) {
    const out = [];
    for (const e of entries) {
      if (extOf(e.path) === "zip") {
        const f = await e.blob();
        const inner = await readZip(f, dirName(e.path));
        for (const x of inner) out.push(x);
      } else out.push(e);
    }
    return out;
  }

  // ----- manifest normalization (ReportGlass manifest shape) -----
  function guessSequence(desc) {
    const d = String(desc || "");
    if (/SURVEY|SCOUT|LOCALI[SZ]ER|\bLOC\b/i.test(d)) return "scout";
    if (/STIR/i.test(d)) return "stir";
    if (/POST|\+C\b|GAD|CONTRAST/i.test(d) && /T1/i.test(d)) return "t1post";
    if (/T1/i.test(d)) return "t1";
    if (/T2/i.test(d)) return "t2";
    return "";
  }
  const SEQ_LABELS = { scout: "Localizer / Scout", stir: "STIR (Fluid)", t1post: "T1 Post-Contrast", t1: "T1", t2: "T2" };
  function normalizeManifest(m) {
    if (!m || typeof m !== "object" || !Array.isArray(m.studies) || !m.studies.length) throw new Error("manifest.json has no studies");
    let total = 0, totalSeries = 0;
    const studies = [];
    m.studies.forEach((st, k) => {
      if (!st || typeof st !== "object" || !Array.isArray(st.series)) return;
      st.id = String(st.id || st.study_id || "study_" + (k + 1));
      st.study_id = String(st.study_id || st.id);
      st.name = String(st.name || "Study " + (k + 1));
      st.date = st.date ? String(st.date) : "";
      st.local = true;
      const series = [];
      st.series.forEach((se, j) => {
        if (!se || typeof se !== "object" || !Array.isArray(se.slices)) return;
        const slices = se.slices.filter((sl) => sl && typeof sl === "object" && (sl.file || sl._gray));
        if (!slices.length) return;
        se.id = String(se.id || se.series_id || se.number || j + 1);
        se.series_id = String(se.series_id || se.id);
        if (se.number === undefined || se.number === null || se.number === "") se.number = se.id;
        se.description = String(se.description || "Series " + se.number);
        se.plane = String(se.plane || slices[0].plane || "");
        se.sequence = String(se.sequence || guessSequence(se.description));
        se.sequenceLabel = String(se.sequenceLabel || SEQ_LABELS[se.sequence] || se.description);
        slices.forEach((sl, n) => { if (sl.i === undefined) sl.i = n + 1; if (!sl.plane) sl.plane = se.plane; });
        se.slices = slices;
        se.sliceCount = slices.length;
        if (!Array.isArray(se.thickness)) se.thickness = Array.from(new Set(slices.map((s) => s.thickness).filter((v) => typeof v === "number")));
        if (!Array.isArray(se.stacks)) se.stacks = [];
        total += slices.length;
        series.push(se);
      });
      if (!series.length) return;
      st.series = series;
      st.seriesCount = series.length;
      st.sliceCount = series.reduce((a, s) => a + s.sliceCount, 0);
      totalSeries += series.length;
      studies.push(st);
    });
    if (!studies.length) throw new Error("manifest.json lists no series with slices");
    m.studies = studies; m.totalSlices = total; m.totalSeries = totalSeries;
    return m;
  }

  // ----- findings validation (legacy + v2) -----
  function summarizeFindings(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("the file is not a findings object");
    if (!data.studies || typeof data.studies !== "object" || Array.isArray(data.studies)) throw new Error("missing the \"studies\" section");
    let slices = 0, findings = 0, anatomy = 0, studies = 0;
    for (const st of Object.values(data.studies)) {
      if (!st || typeof st !== "object") throw new Error("a study entry is not an object");
      studies++;
      const ser = st.series && typeof st.series === "object" ? st.series : {};
      for (const se of Object.values(ser)) {
        if (!se || typeof se !== "object") throw new Error("a series entry is not an object");
        const sls = se.slices && typeof se.slices === "object" ? se.slices : {};
        for (const a of Object.values(sls)) {
          if (!a || typeof a !== "object") throw new Error("a slice entry is not an object");
          slices++;
          if (a.hotspots !== undefined && !Array.isArray(a.hotspots)) throw new Error("\"hotspots\" must be a list");
          findings += findingHotspots(a).length;
          if (Array.isArray(a.anatomy)) anatomy += a.anatomy.length;
          if (Array.isArray(a.hotspots)) anatomy += a.hotspots.filter(isAnatomyMark).length;
        }
      }
    }
    if (data.schema_version !== undefined && !/^[12](\.\d+)?$/.test(String(data.schema_version))) throw new Error("unknown schema_version " + String(data.schema_version));
    return { slices, findings, anatomy, studies };
  }
  function applyFindings(data, sum) {
    S.annotations = data;
    closeHotspotPopup();
    renderReviewList();
    if (S.series) { renderSeriesList(); renderFindings(); }
    updateFindingControls();
    if (sum.findings || sum.slices) setSide("review");
    requestDraw();
    const match = S.manifest && S.manifest.studies.some((st) => data.studies[st.study_id || st.id]);
    rgToast("Loaded " + sum.findings + " findings across " + sum.slices + " slices" + (sum.anatomy ? " \u00b7 " + sum.anatomy + " anatomy labels" : "") + (S.manifest && !match ? " (no matching study is open)" : ""));
  }
  async function loadFindingsBlob(blob) {
    let data, sum;
    try {
      const txt = await blob.text();
      try { data = JSON.parse(txt); } catch (e) { throw new Error("the file is not valid JSON"); }
      sum = summarizeFindings(data);
    } catch (err) {
      rgNotice("Findings not loaded: " + err.message + ". The current study is unchanged.", "error");
      return false;
    }
    rgHideNotice();
    applyFindings(data, sum);
    return true;
  }

  // ----- raw scan files (Part-10, uncompressed little-endian, monochrome) -----
  // Only the whitelisted geometry/display tags below are decoded. Patient, institution,
  // physician and date tags are skipped without being read.
  const TS_IMPLICIT = "1.2.840.10008.1.2", TS_EXPLICIT = "1.2.840.10008.1.2.1";
  const LONG_VR = new Set(["OB", "OD", "OF", "OL", "OV", "OW", "SQ", "SV", "UC", "UN", "UR", "UT", "UV"]);
  const SCAN_TAGS = {
    0x00020010: "ts", 0x00080060: "modality", 0x0008103e: "seriesDesc", 0x00180024: "seqName", 0x00181030: "protocol",
    0x00180050: "thickness", 0x00180080: "tr", 0x00180081: "te", 0x0020000e: "seriesKey", 0x00200011: "seriesNum",
    0x00200013: "instance", 0x00200032: "ipp", 0x00200037: "iop", 0x00201041: "location", 0x00280002: "spp",
    0x00280004: "photometric", 0x00280010: "rows", 0x00280011: "cols", 0x00280030: "spacing", 0x00280100: "bits",
    0x00280101: "bitsStored", 0x00280103: "pixRep", 0x00281050: "wc", 0x00281051: "ww", 0x00281052: "intercept", 0x00281053: "slope",
  };
  const US_KEYS = new Set(["spp", "rows", "cols", "bits", "bitsStored", "pixRep"]);
  function isScanMagic(u8) { return u8.length >= 132 && u8[128] === 0x44 && u8[129] === 0x49 && u8[130] === 0x43 && u8[131] === 0x4d; }
  function parseScan(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf), len = buf.byteLength;
    if (!isScanMagic(u8)) return null;
    const UNDEF = 0xffffffff;
    const str = (p, n) => { let s = ""; const e = Math.min(p + Math.min(n, 512), len); for (let i = p; i < e; i++) { const c = u8[i]; if (!c) break; s += String.fromCharCode(c); } return s.trim(); };
    const header = (p, exp) => {
      if (p + 8 > len) return null;
      const g = dv.getUint16(p, true), e = dv.getUint16(p + 2, true), tag = ((g << 16) | e) >>> 0;
      if (g === 0xfffe) return { tag, vr: "", len: dv.getUint32(p + 4, true), val: p + 8 };
      if (exp) {
        const vr = String.fromCharCode(u8[p + 4], u8[p + 5]);
        if (LONG_VR.has(vr)) return p + 12 > len ? null : { tag, vr, len: dv.getUint32(p + 8, true), val: p + 12 };
        return { tag, vr, len: dv.getUint16(p + 6, true), val: p + 8 };
      }
      return { tag, vr: "", len: dv.getUint32(p + 4, true), val: p + 8 };
    };
    let guard = 0;
    const skipItem = (p, exp) => {
      while (p + 8 <= len && guard++ < 200000) {
        const h = header(p, exp); if (!h) return len;
        if (h.tag === 0xfffee00d) return h.val;
        p = h.len === UNDEF ? skipSeq(h.val, exp) : h.val + h.len;
      }
      return len;
    };
    const skipSeq = (p, exp) => {
      while (p + 8 <= len && guard++ < 200000) {
        const h = header(p, exp); if (!h) return len;
        if (h.tag === 0xfffee0dd) return h.val;
        if (h.tag === 0xfffee000) { p = h.len === UNDEF ? skipItem(h.val, exp) : h.val + h.len; continue; }
        return len;
      }
      return len;
    };
    const out = {};
    let p = 132;
    while (p + 8 <= len && dv.getUint16(p, true) === 0x0002) {
      const h = header(p, true); if (!h) break;
      if (h.tag === 0x00020010) out.ts = str(h.val, h.len);
      p = h.val + h.len;
    }
    const ts = out.ts || TS_EXPLICIT;
    if (ts !== TS_IMPLICIT && ts !== TS_EXPLICIT) return { unsupported: true, compressed: ts !== "1.2.840.10008.1.2.2" };
    const exp = ts === TS_EXPLICIT;
    while (p + 8 <= len && guard++ < 200000) {
      const h = header(p, exp); if (!h) break;
      if (h.tag === 0x7fe00010) {
        if (h.len === UNDEF) return { unsupported: true, compressed: true };
        out.pixelOffset = h.val; out.pixelLength = h.len; break;
      }
      if (h.len === UNDEF) { p = skipSeq(h.val, exp); continue; }
      const key = SCAN_TAGS[h.tag];
      if (key && key !== "ts") out[key] = US_KEYS.has(key) ? (h.len >= 2 ? dv.getUint16(h.val, true) : 0) : str(h.val, h.len);
      p = h.val + h.len;
    }
    if (out.pixelOffset === undefined) return { unsupported: true, reason: "no pixel data" };
    const rows = out.rows | 0, cols = out.cols | 0, bits = out.bits || 16, spp = out.spp || 1;
    if (!rows || !cols || spp !== 1 || (bits !== 8 && bits !== 16)) return { unsupported: true, reason: "color or unusual pixel format" };
    const n = rows * cols;
    if (out.pixelLength < n * (bits / 8) || out.pixelOffset + n * (bits / 8) > len) return { unsupported: true, reason: "truncated pixel data" };
    const nums = (s) => String(s || "").split("\\").map(Number).filter((v) => isFinite(v));
    const slope = nums(out.slope)[0] || 1, icpt = nums(out.intercept)[0] || 0;
    const signed = out.pixRep === 1, stored = out.bitsStored || bits;
    const vals = new Float32Array(n);
    const off = out.pixelOffset;
    if (bits === 8) {
      for (let k = 0; k < n; k++) { const v = u8[off + k]; vals[k] = (signed ? (v << 24) >> 24 : v) * slope + icpt; }
    } else {
      const mask = stored < 16 ? (1 << stored) - 1 : 0xffff;
      for (let k = 0; k < n; k++) {
        const v = signed ? dv.getInt16(off + 2 * k, true) : (dv.getUint16(off + 2 * k, true) & mask);
        vals[k] = v * slope + icpt;
      }
    }
    let lo, hi;
    const wc = nums(out.wc)[0], ww = nums(out.ww)[0];
    if (isFinite(wc) && isFinite(ww) && ww > 1) { lo = wc - ww / 2; hi = wc + ww / 2; }
    else {
      const step = Math.max(1, Math.floor(n / 65536)), sample = [];
      for (let k = 0; k < n; k += step) sample.push(vals[k]);
      sample.sort((a, b) => a - b);
      lo = sample[Math.floor(sample.length * 0.01)]; hi = sample[Math.min(sample.length - 1, Math.floor(sample.length * 0.995))];
      if (!(hi > lo)) { lo = sample[0]; hi = sample[sample.length - 1] + 1; }
    }
    const inv = /MONOCHROME1/i.test(out.photometric || "");
    const gray = new Uint8Array(n), scale = 255 / (hi - lo);
    for (let k = 0; k < n; k++) {
      let g = (vals[k] - lo) * scale; g = g < 0 ? 0 : g > 255 ? 255 : g;
      gray[k] = inv ? 255 - g : g;
    }
    const iop = nums(out.iop), ipp = nums(out.ipp), spacing = nums(out.spacing);
    let plane = "", normal = null;
    if (iop.length === 6) {
      normal = [iop[1] * iop[5] - iop[2] * iop[4], iop[2] * iop[3] - iop[0] * iop[5], iop[0] * iop[4] - iop[1] * iop[3]];
      const ax = normal.map(Math.abs), m = Math.max(ax[0], ax[1], ax[2]);
      plane = m === ax[0] ? "Sagittal" : m === ax[1] ? "Coronal" : "Axial";
    }
    const planePos = normal && ipp.length === 3 ? ipp[0] * normal[0] + ipp[1] * normal[1] + ipp[2] * normal[2] : null;
    const loc = nums(out.location)[0];
    return {
      gray, w: cols, h: rows,
      meta: {
        seriesKey: out.seriesKey || "", seriesNum: nums(out.seriesNum)[0], instance: nums(out.instance)[0],
        description: out.seriesDesc || out.protocol || out.seqName || "", modality: out.modality || "",
        plane, planePos, location: isFinite(loc) ? loc : planePos, thickness: nums(out.thickness)[0],
        pixelSpacing: spacing.length >= 2 ? spacing.slice(0, 2) : null, te: nums(out.te)[0], tr: nums(out.tr)[0],
      },
    };
  }
  async function openScanEntries(cands) {
    const groups = new Map();
    let compressed = 0, other = 0, done = 0;
    for (const e of cands) {
      done++;
      if (done % 10 === 0) rgToast("Reading scan files " + done + " / " + cands.length + "\u2026", 8000);
      let r = null;
      try { r = parseScan(await (await e.blob()).arrayBuffer()); } catch (err) { r = { unsupported: true }; }
      if (!r) continue;
      if (r.unsupported) { if (r.compressed) compressed++; else other++; continue; }
      const key = r.meta.seriesKey || String(r.meta.seriesNum !== undefined ? r.meta.seriesNum : "1");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    const skippedMsg = compressed ? compressed + " compressed scan file" + (compressed === 1 ? " was" : "s were") + " skipped. Convert them locally with the included prep script, then open its output folder." : "";
    if (!groups.size) {
      rgNotice(skippedMsg || "No readable scan images were found. Open a ReportGlass study folder or .zip, or uncompressed scan files.", skippedMsg ? "warn" : "error");
      return false;
    }
    const series = [];
    const usedIds = new Set();
    let idx = 0, modality = "";
    for (const list of groups.values()) {
      idx++;
      const m0 = list[0].meta;
      modality = modality || m0.modality;
      const byPos = list.every((r) => typeof r.meta.planePos === "number");
      const byLoc = list.every((r) => typeof r.meta.location === "number");
      list.sort((a, b) => byLoc ? a.meta.location - b.meta.location : byPos ? a.meta.planePos - b.meta.planePos : (a.meta.instance || 0) - (b.meta.instance || 0));
      let id = String(isFinite(m0.seriesNum) ? m0.seriesNum : idx);
      while (usedIds.has(id)) id += "b";
      usedIds.add(id);
      let seq = guessSequence(m0.description);
      if (!seq && isFinite(m0.te)) seq = m0.te >= 60 ? "t2" : (m0.te < 30 && isFinite(m0.tr) && m0.tr < 1000 ? "t1" : "");
      series.push({
        id, series_id: id, number: id, description: m0.description || "Series " + id, sequence: seq,
        sequenceLabel: SEQ_LABELS[seq] || (m0.description || "Series " + id), plane: m0.plane,
        slices: list.map((r, k) => ({
          i: k + 1, file: "", instance: isFinite(r.meta.instance) ? r.meta.instance : k + 1,
          location: typeof r.meta.location === "number" ? Math.round(r.meta.location * 10) / 10 : null,
          thickness: isFinite(r.meta.thickness) ? r.meta.thickness : null, plane: r.meta.plane || m0.plane,
          width: r.w, height: r.h, pixelSpacing: r.meta.pixelSpacing, _gray: r.gray,
        })),
      });
    }
    series.sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
    const m = normalizeManifest({ studies: [{ id: "local_study", study_id: "local_study", name: "Opened Study", date: "", modality: modality || "", series }] });
    S.localSource = { kind: "scan", get: () => Promise.reject(new Error("in memory")) };
    applyStudy(m, null);
    if (skippedMsg) rgNotice(skippedMsg, "warn"); else rgHideNotice();
    rgToast("Opened " + m.totalSlices + " slices in " + m.totalSeries + " series");
    return true;
  }

  // ----- open a study from entries -----
  function applyStudy(m, ann) {
    setPlaying(false);
    closeHotspotPopup();
    S.manifest = m;
    S.annotations = ann;
    S.study = null; S.series = null;
    renderStudyTabs();
    selectStudy(m.studies[0].id);
    renderReviewList();
    setSide(ann ? "review" : "series");
    hideWelcome();
    $("emptyMsg").hidden = true;
  }
  async function openBundle(manEntry, entries) {
    let m;
    try { m = JSON.parse(await (await manEntry.blob()).text()); } catch (e) { throw new Error("manifest.json is not valid JSON"); }
    if (m && m.schema && !/^reportglass\.manifest\//.test(String(m.schema))) rgNotice("Unknown manifest schema; trying to open it anyway.", "warn");
    normalizeManifest(m);
    const base = dirName(manEntry.path);
    const byPath = new Map(), byName = new Map();
    for (const e of entries) {
      byPath.set(e.path, e);
      const b = baseName(e.path);
      byName.set(b, byName.has(b) ? null : e);
    }
    const find = (file) => byPath.get(normPath((base ? base + "/" : "") + file)) || byPath.get(normPath(file)) || byName.get(baseName(file)) || null;
    let missing = 0;
    for (const st of m.studies) for (const se of st.series) for (const sl of se.slices) if (!sl._gray && !find(sl.file)) missing++;
    if (missing === m.totalSlices) throw new Error("none of the slice images listed in manifest.json were found next to it");
    let ann = null, annMsg = "";
    const annEntry = byPath.get(normPath((base ? base + "/" : "") + "annotations.json")) || entries.filter((e) => baseName(e.path) === "annotations.json").sort((a, b) => a.path.length - b.path.length)[0];
    if (annEntry) {
      try {
        const data = JSON.parse(await (await annEntry.blob()).text());
        const sum = summarizeFindings(data);
        ann = data; annMsg = " \u00b7 " + sum.findings + " findings";
      } catch (e) { rgNotice("The study opened, but its annotations.json could not be read (" + e.message + ").", "warn"); }
    }
    S.localSource = {
      kind: "bundle",
      get: async (file) => { const e = find(file); if (!e) throw new Error("missing " + file); return e.blob(); },
    };
    applyStudy(m, ann);
    if (!annEntry || ann) rgHideNotice();
    if (missing) rgNotice(missing + " slice image" + (missing === 1 ? " is" : "s are") + " missing from the opened folder.", "warn");
    rgToast("Opened " + m.totalSlices + " slices in " + m.totalSeries + " series" + annMsg);
  }
  function openImageStack(imgs) {
    imgs.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
    const byPath = new Map(imgs.map((e) => [e.path, e]));
    const m = normalizeManifest({ studies: [{ id: "local_images", name: "Image Stack", date: "", series: [{ id: "1", description: "Image stack", plane: "", slices: imgs.map((e, k) => ({ i: k + 1, file: e.path, instance: k + 1, location: null, thickness: null })) }] }] });
    S.localSource = { kind: "bundle", get: (file) => { const e = byPath.get(file); return e ? e.blob() : Promise.reject(new Error("missing")); } };
    applyStudy(m, null);
    rgHideNotice();
    rgToast("Opened " + imgs.length + " images (no manifest.json, so no geometry)");
  }
  async function openEntries(raw) {
    if (!raw || !raw.length) return;
    rgToast("Opening\u2026", 8000);
    try {
      const entries = await expandZips(raw);
      const mans = entries.filter((e) => baseName(e.path).toLowerCase() === "manifest.json").sort((a, b) => a.path.split("/").length - b.path.split("/").length);
      if (mans.length) return void (await openBundle(mans[0], entries));
      const jsons = entries.filter((e) => extOf(e.path) === "json");
      if (jsons.length && jsons.length === entries.length) return void (await loadFindingsBlob(await jsons[0].blob()));
      const IMG = new Set(["png", "jpg", "jpeg"]), SKIP = new Set(["json", "txt", "md", "pdf", "html", "htm", "css", "js", "csv", "xml", "zip", "ini", "log", "exe", "inf", "ico", "db"]);
      const scans = entries.filter((e) => !SKIP.has(extOf(e.path)) && !IMG.has(extOf(e.path)) && e.size > 132);
      if (scans.length) return void (await openScanEntries(scans));
      const imgs = entries.filter((e) => IMG.has(extOf(e.path)));
      if (imgs.length) return void openImageStack(imgs);
      rgNotice("Nothing to open: choose a ReportGlass study folder or .zip, uncompressed scan files, or a findings .json.", "error");
    } catch (err) {
      rgNotice("Could not open the study: " + err.message + ". The current study is unchanged.", "error");
    } finally {
      const t = $("toast"); if (t && /^(Opening|Reading)/.test(t.textContent)) t.hidden = true;
    }
  }

  // ----- AI Prompt -----
  function scrubInventoryText(s) {
    return String(s || "").replace(/\b\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}\b/g, "").replace(/\b(19|20)\d{6}\b/g, "").replace(/\s{2,}/g, " ").trim();
  }
  function buildInventory() {
    const L = ["## Your Study Inventory (zero PII)", ""];
    if (!S.localSource || !S.manifest || !S.manifest.studies || !S.manifest.studies.length) {
      L.push("No local study is open yet. Open your scan folder or .zip with Open Study first if you want your series and slice counts filled in automatically, or paste your de-identified radiology report below.");
      return L.join("\n");
    }
    L.push("Auto-filled from the study you opened in ReportGlass (no names, birth dates, ID numbers, or dates). Use the exact study_id and series IDs below in annotations.json:", "");
    S.manifest.studies.forEach((st, k) => {
      const sid = scrubInventoryText(st.study_id || st.id) || ("study_" + (k + 1));
      const mod = st.modality ? " \u00b7 " + scrubInventoryText(st.modality) : "";
      L.push("### Study " + (k + 1) + " (`" + sid + "`): " + (scrubInventoryText(st.name) || "Study") + mod + " \u00b7 " + st.seriesCount + " series \u00b7 " + st.sliceCount + " slices");
      for (const se of st.series) {
        const sl = se.slices || [];
        const s0 = sl[0] || {};
        const dims = s0.width && s0.height ? s0.width + "\u00d7" + s0.height + " px" : "size n/a";
        const th = Array.from(new Set(sl.map((s) => s.thickness).filter((v) => typeof v === "number"))).map((v) => v + " mm");
        const locs = sl.map((s) => s.location).filter((v) => typeof v === "number");
        const range = locs.length ? "location " + Math.min.apply(null, locs).toFixed(1) + " to " + Math.max.apply(null, locs).toFixed(1) + " mm" : "location n/a";
        L.push("- Series `" + scrubInventoryText(se.series_id || se.id) + "` \u00b7 " + scrubInventoryText(humanSeriesTitle(se)) + " \u00b7 " + (se.plane || "plane n/a") + " \u00b7 " + se.sliceCount + " slices \u00b7 " + dims + " \u00b7 thickness " + (th.length ? th.join(", ") : "n/a") + " \u00b7 " + range);
      }
      L.push("");
    });
    if (S.annotations) {
      try { const sum = summarizeFindings(S.annotations); L.push("Findings file currently loaded: " + sum.findings + " findings and " + sum.anatomy + " anatomy labels across " + sum.slices + " slices."); } catch (e) { /* ignore */ }
    }
    return L.join("\n");
  }
  function buildAiPrompt() { return RG_PROMPT.trim() + "\n\n---\n\n" + buildInventory() + "\n"; }
  let aiReturnFocus = null;
  function openAiModal() {
    const txt = buildAiPrompt();
    $("aiPrompt").value = txt;
    $("aiPromptStats").textContent = txt.length.toLocaleString() + " characters \u00b7 no names, IDs or dates";
    aiReturnFocus = document.activeElement;
    $("aiModal").hidden = false;
    $("aiPrompt").scrollTop = 0;
    $("aiCopyBtn").focus();
  }
  function closeAiModal() {
    if ($("aiModal").hidden) return;
    $("aiModal").hidden = true;
    if (aiReturnFocus && aiReturnFocus.focus) aiReturnFocus.focus();
  }
  async function copyAiPrompt() {
    const ta = $("aiPrompt"), btn = $("aiCopyBtn");
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(ta.value); ok = true; } } catch (e) { ok = false; }
    if (!ok) {
      ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    }
    btn.textContent = ok ? "Copied!" : "Press Ctrl+C";
    btn.classList.toggle("copied", ok);
    clearTimeout(copyAiPrompt._t);
    copyAiPrompt._t = setTimeout(() => { btn.textContent = "Copy Prompt"; btn.classList.remove("copied"); }, 1800);
    return ok;
  }

  // ----- wiring -----
  function initPortable() {
    const menu = $("openMenu"), obtn = $("openStudyBtn");
    const setMenu = (open) => {
      if (open) {
        const r = obtn.getBoundingClientRect();
        menu.hidden = false;
        const w = menu.offsetWidth || 240;
        const top = r.height ? r.bottom + 6 : 52;
        const left = r.width ? Math.min(Math.max(8, r.left), window.innerWidth - w - 8) : window.innerWidth - w - 8;
        menu.style.top = top + "px"; menu.style.left = Math.max(8, left) + "px";
      } else menu.hidden = true;
      obtn.setAttribute("aria-expanded", String(open));
    };
    obtn.addEventListener("click", (e) => { e.stopPropagation(); setMenu(menu.hidden); if (!menu.hidden) { const f = menu.querySelector("button"); if (f) f.focus(); } });
    document.addEventListener("pointerdown", (e) => { if (!menu.hidden && !e.target.closest("#openMenu, #openStudyBtn")) setMenu(false); });
    const pick = (which) => {
      setMenu(false);
      const id = which === "folder" ? "openFolderInput" : which === "findings" ? "findingsInput" : "openFilesInput";
      const inp = $(id); inp.value = ""; inp.click();
    };
    for (const b of menu.querySelectorAll("[data-open]")) b.addEventListener("click", () => pick(b.dataset.open));
    $("welcomeOpenBtn").addEventListener("click", () => pick("files"));
    $("welcomeFolderBtn").addEventListener("click", () => pick("folder"));
    $("openFilesInput").addEventListener("change", (e) => openEntries(entriesFromFileList(e.target.files)));
    $("openFolderInput").addEventListener("change", (e) => openEntries(entriesFromFileList(e.target.files)));
    $("findingsInput").addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; if (f) loadFindingsBlob(f); });
    $("noticeClose").addEventListener("click", rgHideNotice);
    $("copyAiBtn").addEventListener("click", openAiModal);
    $("aiModalClose").addEventListener("click", closeAiModal);
    $("aiCopyBtn").addEventListener("click", copyAiPrompt);
    $("aiModal").addEventListener("pointerdown", (e) => { if (e.target === $("aiModal")) closeAiModal(); });
    window.addEventListener("keydown", (e) => {
      if (!$("aiModal").hidden) {
        if (e.key === "Escape") { e.preventDefault(); closeAiModal(); }
        else if (e.key === "Tab") {
          const f = Array.from($("aiModal").querySelectorAll("button, textarea"));
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
        }
        e.stopImmediatePropagation();
        return;
      }
      if (!menu.hidden && e.key === "Escape") { setMenu(false); obtn.focus(); e.stopImmediatePropagation(); }
    }, true);
    // drag and drop anywhere on the window
    const ov = $("dropOverlay");
    let depth = 0;
    const hasFiles = (e) => !!(e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf("Files") >= 0);
    window.addEventListener("dragenter", (e) => { if (!hasFiles(e)) return; e.preventDefault(); depth++; ov.hidden = false; });
    window.addEventListener("dragover", (e) => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; ov.hidden = false; });
    window.addEventListener("dragleave", (e) => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth) ov.hidden = true; });
    window.addEventListener("drop", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); depth = 0; ov.hidden = true;
      entriesFromDrop(e.dataTransfer).then(openEntries, (err) => rgNotice("Could not read the dropped files: " + err.message, "error"));
    });
    S.portable = { openEntries, loadFindingsBlob, buildAiPrompt, parseScan, readZip };
  }


  // ---------- Wave 3: Guided Demo Walkthrough (#demo & Demo button) ----------
  // Single timeline array + 100ms setInterval; 100% synthetic phantom scan data;
  // zero network requests, zero storage writes, zero clipboard writes.
  const DEMO_STORY = {"schema_version":"2.0","demo_badge":"DEMO","pacing":{"target_seconds":75,"card_hold_seconds":3.5,"pace_factor_G":1.0},"synthetic_study":{"id":"demo_spine_example","name":"Sample Spine Scan (Demo)","date":"2026-01-15","modality":"MR","safety":{"non_diagnostic":true,"text":"Sample demonstration data only. Not a real patient scan or medical diagnosis."},"series":[{"number":"101","title":"Side View \u00b7 T2 Fluid & Discs","scanner_code":"DEMO SAG T2","plane":"Sagittal","sequence":"t2","sliceCount":9,"featuredSlice":5},{"number":"201","title":"Cross-Section \u00b7 Axial T2","scanner_code":"DEMO AX T2","plane":"Axial","sequence":"t2","sliceCount":7,"featuredSlice":4}],"findings":[{"id":"demo-f1","series":"101","slice":5,"featured":true,"x":0.52,"y":0.62,"r":0.055,"severity":"moderate","source":"radiology_report","verified":true,"confidence":"high","label":"Sample L4-L5 Disc Bulge","clinical":"Mild broad-based posterior disc bulge at L4-L5 without severe central canal stenosis.","plain_english":"A mild outward bulge of the cushion between the L4 and L5 spine bones, without severe pinching of the main nerve canal.","source_quote":"Synthetic demo report: Mild broad-based posterior disc bulge at L4-L5 without severe central canal stenosis."},{"id":"demo-f2","series":"201","slice":4,"featured":true,"x":0.44,"y":0.56,"r":0.05,"severity":"mild","source":"radiology_report","verified":true,"confidence":"high","label":"Sample Facet Joint Fluid","clinical":"Trace fluid within the right L4-L5 facet joint consistent with mild degenerative change.","plain_english":"A tiny amount of extra fluid in the small stabilizing joint on the right side, a common sign of everyday wear.","source_quote":"Synthetic demo report: Trace fluid within the right L4-L5 facet joint."}],"anatomy":[{"id":"demo-a1","series":"101","slice":5,"x":0.42,"y":0.5,"r":0.06,"source":"ai_observation","verified":true,"label":"Vertebral Body (Sample)","description":"Main weight-bearing bone block of the lower spine.","flag_reason":"Synthetic anatomy landmark for demo walkthrough."},{"id":"demo-a2","series":"101","slice":5,"x":0.6,"y":0.5,"r":0.055,"source":"ai_observation","verified":true,"label":"Spinal Canal (Sample)","description":"Fluid-filled channel that protects the nerves down the spine.","flag_reason":"Synthetic anatomy landmark for demo walkthrough."}]},"steps":[{"step":1,"who":"Start Here","card":"Open any scan folder or ZIP. Everything stays offline.","ring":"#openStudyBtn","action":"load_synthetic_study"},{"step":2,"who":"Side-by-Side View","card":"Compare enhanced color with the raw grayscale scan.","ring":".panes","action":"show_side_by_side"},{"step":3,"who":"Step Through Slices","card":"Play the scan or scroll slice by slice.","ring":".transport","action":"scrub_slices_to_peak"},{"step":4,"who":"Jump to Findings","card":"Use Next Finding to land on the clearest slice.","ring":"#nextFindingBtn","action":"jump_to_demo_f1"},{"step":5,"who":"Plain English or Clinical","card":"Switch between Plain English, Clinical, or Both anytime.","ring":".voice-toggle","action":"open_f1_popup_and_toggle_voice"},{"step":6,"who":"Inspect Any Point","card":"Hover to see AI landmarks or honest tissue signal.","ring":"#inspector","action":"hover_anatomy_then_outside_air"},{"step":7,"who":"Scan Details Overlay","card":"Click the top overlay bar for full scan details.","ring":"#hud","action":"expand_and_collapse_hud"},{"step":8,"who":"AI Findings Workflow","card":"Click AI Prompt, then load your findings file.","ring":"#copyAiBtn","action":"flash_copied_then_ring_load_findings"}],"closing_card":{"headline":"See your own scans clearly","stats":[{"value":"100% Local","label":"Files stay on your device"},{"value":"2 Voices","label":"Plain English and Clinical"},{"value":"3 Clicks","label":"Open, AI Prompt, Load"}],"bullets":["Open hospital or clinic scan folders without uploading anything.","Pair official radiology reports with verified slice markers.","Walk into your next appointment with clear visual questions."],"cta":"Close this preview to open your own study or run the demo again anytime."},"product_name":"ReportGlass","manifest_schema":"reportglass.manifest/1"};

  function makeDemoSagittalSlice(sliceIndex, totalSlices) {
    const w = 256, h = 256;
    const g = new Uint8Array(w * h);
    const center = (totalSlices - 1) / 2;
    const depth = (sliceIndex - center) / Math.max(1, center); // -1..1, 0 = midline (slice 5)
    const mid = Math.max(0, 1 - Math.abs(depth) * 1.15);
    const bulgePeak = Math.max(0, 1 - Math.abs(sliceIndex - 4) * 0.45);

    for (let y = 0; y < h; y++) {
      const yn = y / h;
      for (let x = 0; x < w; x++) {
        const xn = x / w;
        // Outside body air border (ensures outsideAirMask detects background air cleanly)
        const bx = (xn - 0.50) / 0.34;
        const by = (yn - 0.50) / 0.43;
        const bodyDist = bx * bx + by * by;
        if (bodyDist > 1.0) { g[y * w + x] = 0; continue; }

        // Base soft tissue envelope
        let val = 38 + Math.round(28 * (1 - bodyDist));
        // Subtle paraspinal muscle bands
        const backBand = Math.exp(-Math.pow((xn - 0.72) / 0.08, 2));
        val += Math.round(26 * backBand);
        const frontSoft = Math.exp(-Math.pow((xn - 0.28) / 0.10, 2));
        val += Math.round(18 * frontSoft);

        // Bright T2 CSF spinal canal along x ~ 0.59..0.61
        const canalX = 0.595 + 0.025 * Math.sin((yn - 0.15) * Math.PI * 1.25);
        const canalHalf = 0.030 * (0.45 + 0.55 * mid);
        const cd = Math.abs(xn - canalX);
        if (yn > 0.10 && yn < 0.90 && cd < canalHalf * 1.6) {
          const csf = Math.exp(-Math.pow(cd / canalHalf, 2));
          val = Math.max(val, Math.round(52 + 175 * csf * (0.4 + 0.6 * mid)));
          // Cauda equina / cord core thread inside bright fluid
          if (cd < canalHalf * 0.32 && yn < 0.56) val = Math.max(55, val - Math.round(78 * mid));
        }

        // Stacked vertebral bodies (5 levels) around x ~ 0.42
        for (let lv = 0; lv < 5; lv++) {
          const vy = 0.22 + lv * 0.145;
          const vx = 0.42 + 0.022 * Math.sin((vy - 0.15) * Math.PI * 1.25);
          const dx = Math.abs(xn - vx) / 0.085;
          const dy = Math.abs(yn - vy) / 0.052;
          const box = Math.pow(dx, 4) + Math.pow(dy, 4);
          if (box < 1.0) {
            // Dark cortical rim, mid-bright marrow center
            const rim = box > 0.72 ? 0.42 : 1.0;
            val = Math.round((88 + 44 * mid) * rim);
          }
        }

        // Intervertebral discs between bodies
        for (let lv = 0; lv < 4; lv++) {
          const dy0 = 0.292 + lv * 0.145;
          const dx0 = 0.43 + 0.022 * Math.sin((dy0 - 0.15) * Math.PI * 1.25);
          const ddx = (xn - dx0) / 0.080;
          const ddy = (yn - dy0) / 0.019;
          if (ddx * ddx + ddy * ddy < 1.0) {
            val = Math.round(138 + 42 * (1 - ddx * ddx - ddy * ddy) * mid);
          }
        }

        // Sample L4-L5 posterior disc bulge at (0.52, 0.62) peaking on Slice 5
        if (bulgePeak > 0.05) {
          const bdx = (xn - 0.52) / 0.048;
          const bdy = (yn - 0.62) / 0.030;
          const bd = bdx * bdx + bdy * bdy;
          if (bd < 1.0) {
            const k = (1 - bd) * bulgePeak;
            val = Math.round(val * (1 - 0.55 * k) + 168 * (0.55 * k));
          }
        }

        // Deterministic subtle texture (no Math.random so frame is reproducible)
        const n = ((x * 37 + y * 17 + sliceIndex * 53) & 7) - 3;
        g[y * w + x] = Math.max(0, Math.min(255, val + n));
      }
    }
    return g;
  }

  function makeDemoAxialSlice(sliceIndex, totalSlices) {
    const w = 256, h = 256;
    const g = new Uint8Array(w * h);
    const facetPeak = Math.max(0, 1 - Math.abs(sliceIndex - 3) * 0.55); // Slice 4 (index 3)

    for (let y = 0; y < h; y++) {
      const yn = y / h;
      for (let x = 0; x < w; x++) {
        const xn = x / w;
        const bx = (xn - 0.50) / 0.40;
        const by = (yn - 0.52) / 0.34;
        const bodyDist = bx * bx + by * by;
        if (bodyDist > 1.0) { g[y * w + x] = 0; continue; }

        let val = 34 + Math.round(28 * (1 - bodyDist));
        // Paraspinal muscles (left & right posterior)
        for (const mx of [0.36, 0.64]) {
          const md = Math.pow((xn - mx) / 0.11, 2) + Math.pow((yn - 0.64) / 0.12, 2);
          if (md < 1.0) val += Math.round(38 * (1 - md));
        }

        // Vertebral body / disc anteriorly at (0.50, 0.40)
        const vdx = (xn - 0.50) / 0.145;
        const vdy = (yn - 0.40) / 0.115;
        const vd = vdx * vdx + vdy * vdy;
        if (vd < 1.0) {
          const rim = vd > 0.76 ? 0.45 : 1.0;
          val = Math.round((112 + 26 * (1 - vd)) * rim);
        }

        // Bright T2 spinal canal at (0.50, 0.55)
        const cdx = (xn - 0.50) / 0.052;
        const cdy = (yn - 0.55) / 0.044;
        const cd = cdx * cdx + cdy * cdy;
        if (cd < 1.0) {
          val = Math.round(165 + 78 * (1 - cd));
        }

        // Sample right facet joint trace fluid at (0.44, 0.56) peaking on Slice 4
        if (facetPeak > 0.05) {
          const fdx = (xn - 0.44) / 0.030;
          const fdy = (yn - 0.56) / 0.022;
          const fd = fdx * fdx + fdy * fdy;
          if (fd < 1.0) {
            val = Math.max(val, Math.round(170 + 78 * (1 - fd) * facetPeak));
          }
        }

        const n = ((x * 29 + y * 43 + sliceIndex * 61) & 7) - 3;
        g[y * w + x] = Math.max(0, Math.min(255, val + n));
      }
    }
    return g;
  }

  function buildDemoBundle() {
    const st = DEMO_STORY.synthetic_study;
    const series = st.series.map((se) => {
      const slices = [];
      const isAx = se.plane === "Axial";
      for (let i = 0; i < se.sliceCount; i++) {
        slices.push({
          i: i + 1,
          file: "",
          instance: i + 1,
          location: Math.round((i - Math.floor(se.sliceCount / 2)) * 4.0 * 10) / 10,
          thickness: 4.0,
          plane: se.plane,
          width: 256,
          height: 256,
          pixelSpacing: [0.9, 0.9],
          _gray: isAx ? makeDemoAxialSlice(i, se.sliceCount) : makeDemoSagittalSlice(i, se.sliceCount),
        });
      }
      return {
        id: se.number,
        series_id: se.number,
        number: se.number,
        description: se.scanner_code,
        title: se.title,
        plane: se.plane,
        sequence: se.sequence,
        sequenceLabel: se.title,
        sliceCount: se.sliceCount,
        slices,
      };
    });

    const manifest = normalizeManifest({
      schema: DEMO_STORY.manifest_schema || "reportglass.manifest/1",
      studies: [{
        id: st.id,
        study_id: st.id,
        name: st.name,
        date: st.date,
        modality: st.modality,
        series,
      }],
    });

    // Build strict v2.0 annotations object from DEMO_STORY
    const annSeriesMap = {};
    for (const se of st.series) {
      annSeriesMap[se.number] = { series_note: se.title + " (" + se.scanner_code + ")", slices: {} };
    }
    for (const f of st.findings) {
      const seMap = annSeriesMap[f.series];
      if (!seMap) continue;
      const key = String(f.slice);
      if (!seMap.slices[key]) {
        seMap.slices[key] = { title: f.label, finding: f.plain_english, featured: !!f.featured, hotspots: [] };
      }
      seMap.slices[key].hotspots.push({
        id: f.id,
        label: f.label,
        clinical: f.clinical,
        plain_english: f.plain_english,
        description: f.plain_english,
        source_ref: f.source_quote,
        x: f.x,
        y: f.y,
        radius: f.r,
        severity: f.severity === "moderate" ? "notable" : "info",
        source: f.source,
        verified: !!f.verified,
      });
    }
    for (const a of st.anatomy) {
      const seMap = annSeriesMap[a.series];
      if (!seMap) continue;
      const key = String(a.slice);
      if (!seMap.slices[key]) seMap.slices[key] = { hotspots: [] };
      seMap.slices[key].hotspots.push({
        kind: "anatomy",
        id: a.id,
        label: a.label,
        description: a.description,
        x: a.x,
        y: a.y,
        radius: a.r,
        source: a.source,
        verified: !!a.verified,
      });
    }
    const annotations = {
      schema_version: DEMO_STORY.schema_version || "2.0",
      safety: st.safety,
      studies: { [st.id]: { summary: st.safety.text, series: annSeriesMap } },
    };
    return { manifest, annotations };
  }

  function initDemo() {
    const G = Number((DEMO_STORY.pacing && DEMO_STORY.pacing.pace_factor_G) || 1.0);
    const DURATION_MS = Math.round(((DEMO_STORY.pacing && DEMO_STORY.pacing.target_seconds) || 75) * 1000 * G);
    const CARD_HOLD_MS = Math.round(((DEMO_STORY.pacing && DEMO_STORY.pacing.card_hold_seconds) || 3.5) * 1000 * G);
    const RING_MAP = {
      ".panes": "#viewport",
      ".voice-toggle": "#voiceMode",
      ".transport": ".controls.transport",
    };

    const D = {
      active: false,
      paused: false,
      step: 0,
      elapsedMs: 0,
      durationMs: DURATION_MS,
      timer: null,
      cardHideAt: 0,
      fired: new Set(),
      ringSel: null,
      snap: null,
      bundle: null,
      _stashReal(man, ann) {
        if (!D.snap) return;
        D.snap.manifest = man;
        D.snap.annotations = ann;
        D.snap.localSource = null;
        D.snap.studyId = man && man.studies && man.studies[0] ? man.studies[0].id : null;
        D.snap.seriesId = null;
        D.snap.idx = 0;
        D.snap.welcomeHidden = true;
        D.snap.emptyHidden = true;
      },
    };

    function fmtTime(ms) {
      const s = Math.max(0, Math.floor(ms / 1000));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return m + ":" + (r < 10 ? "0" : "") + r;
    }

    function updateBar() {
      $("demoStepText").textContent = "Step " + Math.max(1, Math.min(8, D.step || 1)) + " of " + DEMO_STORY.steps.length;
      $("demoTimeText").textContent = fmtTime(Math.min(D.elapsedMs, DURATION_MS)) + " / " + fmtTime(DURATION_MS);
      const pb = $("demoPauseBtn");
      pb.textContent = D.paused ? "Play" : "Pause";
      pb.setAttribute("aria-pressed", String(D.paused));
    }

    function positionRing() {
      const rEl = $("demoRing");
      if (!D.active || !D.ringSel) { rEl.hidden = true; return; }
      const sel = RING_MAP[D.ringSel] || D.ringSel;
      const el = document.querySelector(sel);
      if (!el || el.offsetParent === null) { rEl.hidden = true; return; }
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) { rEl.hidden = true; return; }
      const pad = 4;
      const left = Math.max(2, Math.round(rect.left - pad));
      const top = Math.max(2, Math.round(rect.top - pad));
      const width = Math.min(window.innerWidth - left - 2, Math.round(rect.width + pad * 2));
      const height = Math.min(window.innerHeight - top - 2, Math.round(rect.height + pad * 2));
      rEl.style.left = left + "px";
      rEl.style.top = top + "px";
      rEl.style.width = Math.max(0, width) + "px";
      rEl.style.height = Math.max(0, height) + "px";
      rEl.hidden = false;
    }

    function ring(sel) {
      D.ringSel = sel || null;
      positionRing();
    }

    function card(stepNum, who, text, ms) {
      D.step = stepNum;
      $("demoCardStep").textContent = "Step " + stepNum + " of " + DEMO_STORY.steps.length;
      $("demoCardWho").textContent = who;
      $("demoCardText").textContent = text;
      $("demoCard").hidden = false;
      D.cardHideAt = D.elapsedMs + (ms || CARD_HOLD_MS);
      updateBar();
    }

    function data(bundle) {
      S.localSource = { kind: "demo", get: () => Promise.reject(new Error("demo in memory")) };
      applyStudy(bundle.manifest, bundle.annotations);
    }

    function fn(cb) { try { cb(); } catch (e) { /* keep demo moving */ } }

    function showClosingCard() {
      ring(null);
      $("demoCard").hidden = true;
      const cc = DEMO_STORY.closing_card;
      $("demoClosingTitle").textContent = cc.headline;
      const statsEl = $("demoClosingStats");
      statsEl.textContent = "";
      for (const st of cc.stats) {
        const div = document.createElement("div");
        div.className = "demo-stat";
        const b = document.createElement("b"); b.textContent = st.value;
        const sp = document.createElement("span"); sp.textContent = st.label;
        div.append(b, sp);
        statsEl.appendChild(div);
      }
      const bulEl = $("demoClosingBullets");
      bulEl.textContent = "";
      for (const line of cc.bullets) {
        const li = document.createElement("li"); li.textContent = line;
        bulEl.appendChild(li);
      }
      $("demoClosingCta").textContent = cc.cta;
      $("demoClosing").hidden = false;
      $("demoCloseBtn").focus();
    }

    function snapshotState() {
      return {
        manifest: S.manifest,
        annotations: S.annotations,
        localSource: S.localSource,
        studyId: S.study ? S.study.id : null,
        seriesId: S.series ? S.series.id : null,
        idx: S.idx,
        layout: S.layout,
        singleWhich: S.singleWhich,
        voiceMode: S.voiceMode,
        findings: S.findings,
        side: S.side,
        reviewFilter: S.reviewFilter,
        palette: S.palette,
        color: S.color,
        clarity: S.clarity,
        brightness: S.brightness,
        contrast: S.contrast,
        invert: S.invert,
        autoPreset: S.autoPreset,
        zoom: S.zoom,
        panX: S.panX,
        panY: S.panY,
        playing: S.playing,
        fps: S.fps,
        mode: S.mode,
        loopFindings: S.loopFindings,
        padFindings: S.padFindings,
        hudExpanded: S.hudExpanded,
        sidebarCollapsed: document.body.classList.contains("series-collapsed"),
        welcomeHidden: $("welcomeCard").hidden,
        emptyHidden: $("emptyMsg").hidden,
      };
    }

    function restoreState(snap) {
      if (!snap) return;
      setPlaying(false);
      closeHotspotPopup();
      S.hover = null; S.hoverPoint = null; S.hoverHotspot = null;
      S.hudExpanded = snap.hudExpanded;
      S.findings = snap.findings;
      $("findingsBtn").setAttribute("aria-pressed", String(S.findings));
      S.layout = snap.layout;
      setLayout(snap.layout);
      S.singleWhich = snap.singleWhich;
      for (const b of document.querySelectorAll("[data-single]")) b.setAttribute("aria-pressed", String(b.dataset.single === S.singleWhich));
      setVoiceMode(snap.voiceMode, false);
      S.reviewFilter = snap.reviewFilter;
      for (const b of document.querySelectorAll("[data-review-filter]")) b.setAttribute("aria-pressed", String(b.dataset.reviewFilter === S.reviewFilter));
      S.palette = snap.palette;
      $("palette").value = S.palette;
      S.color = snap.color;
      const pct = String(Math.round(S.color * 100));
      $("colorStrength").value = pct; $("colorOut").textContent = pct + "%";
      if ($("colorStrengthBar")) $("colorStrengthBar").value = pct;
      if ($("colorOutBar")) $("colorOutBar").textContent = pct + "%";
      S.clarity = snap.clarity;
      for (const b of document.querySelectorAll("[data-clarity]")) b.setAttribute("aria-pressed", String(b.dataset.clarity === S.clarity));
      S.invert = snap.invert;
      $("invertBtn").setAttribute("aria-pressed", String(S.invert));
      setTone(snap.brightness, snap.contrast);
      S.autoPreset = snap.autoPreset;
      S.zoom = snap.zoom; S.panX = snap.panX; S.panY = snap.panY;
      $("zoom").value = String(Math.round(S.zoom * 100));
      $("zoomOut2").textContent = Math.round(S.zoom * 100) + "%";
      S.fps = snap.fps; S.mode = snap.mode;
      S.loopFindings = snap.loopFindings; S.padFindings = snap.padFindings;
      $("padFindings").checked = S.padFindings;
      document.body.classList.toggle("series-collapsed", snap.sidebarCollapsed);
      const stBtn = $("seriesToggle");
      stBtn.setAttribute("aria-expanded", String(!snap.sidebarCollapsed));
      stBtn.innerHTML = snap.sidebarCollapsed ? "&#187;" : "&#171;";

      S.localSource = snap.localSource;
      S.manifest = snap.manifest;
      S.annotations = snap.annotations;
      S.study = null; S.series = null;
      if (S.manifest && S.manifest.studies && S.manifest.studies.length) {
        renderStudyTabs();
        const targetStudy = S.manifest.studies.find((x) => x.id === snap.studyId) || S.manifest.studies[0];
        selectStudy(targetStudy.id, true);
        if (snap.seriesId && S.study && S.study.series.some((x) => x.id === snap.seriesId)) {
          selectSeries(snap.seriesId);
          setIndex(Math.max(0, Math.min((S.series.sliceCount || 1) - 1, snap.idx || 0)));
        }
        renderReviewList();
        setSide(snap.side || "review");
        hideWelcome();
        $("emptyMsg").hidden = true;
      } else {
        $("studyTabs").textContent = "";
        $("seriesList").textContent = "";
        $("reviewList").textContent = "";
        $("welcomeCard").hidden = snap.welcomeHidden;
        $("emptyMsg").hidden = snap.emptyHidden;
      }
      updateEnhLabel();
      syncVisualPresets();
      requestDraw();
    }

    // Single timeline array ({ t, e }) covering all 8 steps + closing card in 75s
    const stSteps = DEMO_STORY.steps;
    const S_T = (sec) => Math.round(sec * 1000 * G);
    const timeline = [
      // Step 1: Open Study + load synthetic spine scan
      { t: S_T(0.0), e: () => {
        if (!D.bundle) D.bundle = buildDemoBundle();
        data(D.bundle);
        setLayout("side");
        setVoiceMode("both", false);
        S.findings = true;
        $("findingsBtn").setAttribute("aria-pressed", "true");
        setIndex(0);
        ring(stSteps[0].ring);
        card(1, stSteps[0].who, stSteps[0].card, CARD_HOLD_MS);
      } },
      // Step 2: Side-by-Side view
      { t: S_T(9.0), e: () => {
        fn(() => {
          setLayout("side");
          ring(stSteps[1].ring);
          card(2, stSteps[1].who, stSteps[1].card, CARD_HOLD_MS);
        });
      } },
      // Step 3: Scrub slices smoothly to peak (Slice 5)
      { t: S_T(18.0), e: () => {
        fn(() => {
          ring(stSteps[2].ring);
          card(3, stSteps[2].who, stSteps[2].card, CARD_HOLD_MS);
          setIndex(0);
        });
      } },
      { t: S_T(20.0), e: () => fn(() => setIndex(1)) },
      { t: S_T(21.5), e: () => fn(() => setIndex(2)) },
      { t: S_T(23.0), e: () => fn(() => setIndex(3)) },
      { t: S_T(24.5), e: () => fn(() => setIndex(4)) },
      // Step 4: Jump to Findings (demo-f1 on Slice 5, then preview Axial demo-f2, then back to f1)
      { t: S_T(28.0), e: () => {
        fn(() => {
          ring(stSteps[3].ring);
          card(4, stSteps[3].who, stSteps[3].card, CARD_HOLD_MS);
          selectSeries("101");
          setIndex(4);
        });
      } },
      { t: S_T(32.5), e: () => fn(() => { selectSeries("201"); setIndex(3); }) },
      { t: S_T(35.0), e: () => fn(() => { selectSeries("101"); setIndex(4); }) },
      // Step 5: Open demo-f1 popup & cycle Plain English -> Clinical -> Both (save=false)
      { t: S_T(37.0), e: () => {
        fn(() => {
          ring(stSteps[4].ring);
          card(5, stSteps[4].who, stSteps[4].card, CARD_HOLD_MS);
          const hs = hotspotsFor(4);
          if (hs.length) openHotspotPopup(hs[0]);
        });
      } },
      { t: S_T(40.5), e: () => fn(() => setVoiceMode("plain", false)) },
      { t: S_T(43.0), e: () => fn(() => setVoiceMode("clinical", false)) },
      { t: S_T(45.2), e: () => fn(() => setVoiceMode("both", false)) },
      // Step 6: Inspect Any Point (AI anatomy landmark -> Outside body air)
      { t: S_T(47.0), e: () => {
        fn(() => {
          closeHotspotPopup();
          ring(stSteps[5].ring);
          card(6, stSteps[5].who, stSteps[5].card, CARD_HOLD_MS);
          S.hover = "enh";
          S.hoverPoint = { x: Math.round(0.42 * 256), y: Math.round(0.50 * 256) };
          S.hoverHotspot = null;
          requestDraw();
        });
      } },
      { t: S_T(52.0), e: () => {
        fn(() => {
          S.hover = "enh";
          S.hoverPoint = { x: 12, y: 12 };
          S.hoverHotspot = null;
          requestDraw();
        });
      } },
      { t: S_T(55.5), e: () => fn(() => { S.hover = null; S.hoverPoint = null; S.hoverHotspot = null; requestDraw(); }) },
      // Step 7: Scan Details Overlay (expand & collapse #hud)
      { t: S_T(57.0), e: () => {
        fn(() => {
          ring(stSteps[6].ring);
          card(7, stSteps[6].who, stSteps[6].card, CARD_HOLD_MS);
          S.hudExpanded = true;
          requestDraw();
        });
      } },
      { t: S_T(63.5), e: () => fn(() => { S.hudExpanded = false; requestDraw(); }) },
      // Step 8: AI Findings Workflow (visual Copied! flash on #copyAiBtn, zero clipboard write, then ring #openStudyBtn)
      { t: S_T(66.0), e: () => {
        fn(() => {
          ring(stSteps[7].ring);
          card(8, stSteps[7].who, stSteps[7].card, CARD_HOLD_MS);
        });
      } },
      { t: S_T(69.0), e: () => {
        fn(() => {
          const btn = $("copyAiBtn");
          if (btn) { btn.dataset.origText = btn.textContent; btn.textContent = "Copied!"; btn.classList.add("copied"); }
        });
      } },
      { t: S_T(71.2), e: () => {
        fn(() => {
          const btn = $("copyAiBtn");
          if (btn) { btn.textContent = btn.dataset.origText || "AI Prompt"; btn.classList.remove("copied"); }
          ring("#openStudyBtn");
        });
      } },
      // Closing card at 75.0s
      { t: DURATION_MS, e: () => {
        D.paused = true;
        clearInterval(D.timer); D.timer = null;
        updateBar();
        showClosingCard();
      } },
    ];

    function runDueEvents() {
      for (let i = 0; i < timeline.length; i++) {
        if (!D.fired.has(i) && D.elapsedMs >= timeline[i].t) {
          D.fired.add(i);
          timeline[i].e();
        }
      }
      if (!$("demoCard").hidden && D.cardHideAt && D.elapsedMs >= D.cardHideAt) {
        $("demoCard").hidden = true;
      }
      updateBar();
    }

    function startDemo() {
      if (D.active) {
        // Replay from t=0 without losing original snapshot
        clearInterval(D.timer); D.timer = null;
        D.fired.clear(); D.elapsedMs = 0; D.step = 1; D.paused = false; D.cardHideAt = 0;
        $("demoClosing").hidden = true;
      } else {
        D.snap = snapshotState();
        D.active = true;
        D.paused = false;
        D.step = 1;
        D.elapsedMs = 0;
        D.cardHideAt = 0;
        D.fired.clear();
        document.body.classList.add("demo-active");
        $("demoBadge").hidden = false;
        $("demoBar").hidden = false;
        $("demoClosing").hidden = true;
        const m = $("topbarMore"); if (m) m.classList.remove("open");
        const mb = $("moreBtn"); if (mb) mb.setAttribute("aria-expanded", "false");
      }
      runDueEvents();
      D.timer = setInterval(() => {
        if (!D.active || D.paused) return;
        D.elapsedMs += 100;
        runDueEvents();
      }, 100);
    }

    function setDemoPaused(p) {
      if (!D.active || !$("demoClosing").hidden) return;
      D.paused = !!p;
      updateBar();
    }

    function exitDemo() {
      if (!D.active) return;
      clearInterval(D.timer); D.timer = null;
      D.active = false; D.paused = false; D.ringSel = null;
      document.body.classList.remove("demo-active");
      $("demoBadge").hidden = true;
      $("demoBar").hidden = true;
      $("demoCard").hidden = true;
      $("demoRing").hidden = true;
      $("demoClosing").hidden = true;
      const cbtn = $("copyAiBtn");
      if (cbtn && cbtn.dataset.origText) { cbtn.textContent = cbtn.dataset.origText; cbtn.classList.remove("copied"); delete cbtn.dataset.origText; }
      const snap = D.snap; D.snap = null;
      restoreState(snap);
      if (location.hash && /^#demo(?:\b|$)/i.test(location.hash)) {
        try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }

    function jumpToMs(ms) {
      if (!D.active) startDemo();
      D.elapsedMs = Math.max(0, Math.min(DURATION_MS, Number(ms) || 0));
      runDueEvents();
    }

    const db = $("demoBtn");
    if (db) db.addEventListener("click", (e) => { e.currentTarget.blur(); startDemo(); });
    const wdb = $("welcomeDemoBtn");
    if (wdb) wdb.addEventListener("click", (e) => { e.currentTarget.blur(); startDemo(); });
    $("demoPauseBtn").addEventListener("click", (e) => { e.currentTarget.blur(); setDemoPaused(!D.paused); });
    $("demoExitBtn").addEventListener("click", exitDemo);
    $("demoReplayBtn").addEventListener("click", (e) => { e.currentTarget.blur(); startDemo(); });
    $("demoCloseBtn").addEventListener("click", exitDemo);
    $("demoClosing").addEventListener("pointerdown", (e) => { if (e.target === $("demoClosing")) exitDemo(); });
    window.addEventListener("resize", positionRing);
    window.addEventListener("scroll", positionRing, true);
    window.addEventListener("keydown", (e) => {
      if (!D.active) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); exitDemo(); return; }
      if (e.key === " " || e.code === "Space") {
        if (!$("demoClosing").hidden) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.repeat) return;
        if (document.activeElement && document.activeElement.tagName === "BUTTON") document.activeElement.blur();
        setDemoPaused(!D.paused);
      }
    }, true);
    window.addEventListener("hashchange", () => {
      if (/^#demo(?:\b|$)/i.test(location.hash) && !D.active) startDemo();
    });

    S.demo = {
      get active() { return D.active; },
      get paused() { return D.paused; },
      get step() { return D.step; },
      get elapsedMs() { return D.elapsedMs; },
      durationMs: DURATION_MS,
      start: startDemo,
      pause: () => setDemoPaused(true),
      resume: () => setDemoPaused(false),
      exit: exitDemo,
      jumpToMs,
      _stashReal: D._stashReal,
    };

    if (/^#demo(?:\b|$)/i.test(location.hash)) startDemo();
  }

  buildTone();
  bind();
  initPortable();
  initDemo();
  setFps(2);
  updateEnhLabel();
  loadManifest().catch(() => { if (!S.manifest) showWelcome(); });
  window.__mriViewer = S; // QA hook: read-only state inspection
})();
