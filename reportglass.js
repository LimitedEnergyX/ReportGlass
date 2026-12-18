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
      if (labs.includes("left") && labs.includes("right")) extra = " - Right & Left Kidney";
      else if (labs.includes("left")) extra = " - Left Kidney";
      else if (labs.includes("right")) extra = " - Right Kidney";
    } else if (/foramina|disc/.test(groupTitle.toLowerCase()) && /foramen|foraminal/.test(view.labels.join(" ").toLowerCase()) && !/sagittal/i.test(seq)) {
      extra = " - Right Neural Foramen";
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
        else if (typeof sl.file === "string" && sl.file.indexOf("data:image/") === 0) {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => finish(img);
          img.onerror = () => finish(null);
          img.src = sl.file;
        }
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
      if (ad) box.appendChild(document.createTextNode(" - " + ad));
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
    // The guided demo owns the viewport: never lay the welcome card over a running demo
    // (on a #demo load, initDemo() starts the demo before loadManifest() shows the welcome card).
    if (S.demo && S.demo.active) return;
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
  // Single timeline array + 100ms setInterval; real embedded MRI slices (DEMO_REAL_SLICES);
  // zero network requests, zero storage writes, zero clipboard writes.
  const DEMO_STORY = {"schema_version":"2.0","demo_badge":"DEMO","pacing":{"target_seconds":75,"card_hold_seconds":3.5,"pace_factor_G":1.0},"synthetic_study":{"id":"demo_spine_example","name":"Sample Spine Scan (Demo)","date":"2026-01-15","modality":"MR","safety":{"non_diagnostic":true,"text":"Demonstration using real MRI images. For demonstration only, not a medical diagnosis."},"series":[{"number":"101","title":"Side View \u00b7 T2 Fluid & Discs","scanner_code":"DEMO SAG T2","plane":"Sagittal","sequence":"t2","sliceCount":9,"featuredSlice":5},{"number":"201","title":"Cross-Section \u00b7 Axial T2","scanner_code":"DEMO AX T2","plane":"Axial","sequence":"t2","sliceCount":7,"featuredSlice":4}],"findings":[{"id":"demo-f1","series":"101","slice":5,"featured":true,"x":0.49,"y":0.54,"r":0.055,"severity":"moderate","source":"radiology_report","verified":true,"confidence":"high","label":"Sample T7-T8 Disc Level","clinical":"Disc level in the mid thoracic spine, shown as an example of how a report finding is marked on a slice.","plain_english":"A disc level in the middle of the upper-back (thoracic) spine, shown as an example of how a finding is marked on a slice.","source_quote":"Sample demo note: Disc level in the mid thoracic spine, shown as an example of how a report finding is marked on a slice."},{"id":"demo-f2","series":"201","slice":4,"featured":true,"x":0.44,"y":0.52,"r":0.05,"severity":"mild","source":"radiology_report","verified":true,"confidence":"high","label":"Sample Axial Cross-Section","clinical":"Cross-section through the thoracic spine, shown as an example of how a report finding is marked on a slice.","plain_english":"A cross-section view of the upper-back (thoracic) spine, shown as an example of how a finding is marked on a slice.","source_quote":"Sample demo note: cross-section through the thoracic spine."}],"anatomy":[{"id":"demo-a1","series":"101","slice":5,"x":0.44,"y":0.45,"r":0.06,"source":"ai_observation","verified":true,"label":"Vertebral Body (Sample)","description":"Main weight-bearing bone block of the spine.","flag_reason":"Anatomy landmark for demo walkthrough."},{"id":"demo-a2","series":"101","slice":5,"x":0.555,"y":0.42,"r":0.055,"source":"ai_observation","verified":true,"label":"Spinal Canal (Sample)","description":"Fluid-filled channel that protects the nerves down the spine.","flag_reason":"Anatomy landmark for demo walkthrough."}]},"steps":[{"step":1,"who":"Start Here","card":"Open any scan folder or ZIP. Everything stays offline.","ring":"#openStudyBtn","action":"load_synthetic_study"},{"step":2,"who":"Side-by-Side View","card":"Compare enhanced color with the raw grayscale scan.","ring":".panes","action":"show_side_by_side"},{"step":3,"who":"Step Through Slices","card":"Play the scan or scroll slice by slice.","ring":".transport","action":"scrub_slices_to_peak"},{"step":4,"who":"Jump to Findings","card":"Use Next Finding to land on the clearest slice.","ring":"#nextFindingBtn","action":"jump_to_demo_f1"},{"step":5,"who":"Plain English or Clinical","card":"Switch between Plain English, Clinical, or Both anytime.","ring":".voice-toggle","action":"open_f1_popup_and_toggle_voice"},{"step":6,"who":"Inspect Any Point","card":"Hover to see AI landmarks or honest tissue signal.","ring":"#inspector","action":"hover_anatomy_then_outside_air"},{"step":7,"who":"Scan Details Overlay","card":"Click the top overlay bar for full scan details.","ring":"#hud","action":"expand_and_collapse_hud"},{"step":8,"who":"AI Findings Workflow","card":"Click AI Prompt, then load your findings file.","ring":"#copyAiBtn","action":"flash_copied_then_ring_load_findings"}],"closing_card":{"headline":"See your own scans clearly","stats":[{"value":"100% Local","label":"Files stay on your device"},{"value":"2 Voices","label":"Plain English and Clinical"},{"value":"3 Clicks","label":"Open, AI Prompt, Load"}],"bullets":["Open hospital or clinic scan folders without uploading anything.","Pair official radiology reports with verified slice markers.","Walk into your next appointment with clear visual questions."],"cta":"Close this preview to open your own study or run the demo again anytime."},"product_name":"ReportGlass","manifest_schema":"reportglass.manifest/1"};

  // Real MRI slices for the guided demo, embedded inline as grayscale WebP data URLs so the
  // portable ZIP works from file:// with no network requests and no tainted-canvas errors.
  // Series 101: sagittal T2, 9 consecutive slices (source slices 3-11, midline = demo slice 5).
  // Series 201: axial T2, 7 consecutive slices from one stack (source slices 34-40, demo slice 4).
  const DEMO_REAL_SLICES = {"101":["data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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"],"201":["data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,UklGRtAyAABXRUJQVlA4IMQyAADQ7QCdASpAAUABPm0uk0YkIqGhL9MbQIANiWkcZg88XB/xD/h+Dfl8+qfwXo344+07Ua8B8cv2l8b/mhqHfmP9p81yC72ioL+zHHV4kf7e+vnkj/+PTQ9FDtOBzID6ul6FiUXsYAvzbFO5D3y1sZRUKnHpVr7mRYSBu+EMdjRf3lc9Imcyf+b+v34UKvPLnhhqv5GSV6ZkdQXpuqO0aAxVo51jgnFBDeYw53nU5vaHz8ac/BO81VQjfkAJ4WEqb/1LPWRdQFElWm3e2nJ6BzKxkVoFeL1BBJbJ4+AL10Bx89ThbqeRzYZMfjQt57+/jooJlRpY0BGgvGpiGu7cd43bWZAlwOS2cbZDkXZvbObRP2BnfEH4yGAYCLn7H9Lp03paVmcPOd7zypj0WgnyFUV4MU0db9Ah6zELB2ZpuTVguM9G1f6oOXbXx6Apmt/LJY4lMB7HGU2nWhsgoyrdG3cLGoEBqyx4aibwxcT5sh7eA8hO1as67CJsK/W9jf2C2qPq4+HvWROuCZULIgPwCa7jmUCAufnr4B9nnd/1pOD79K31gvw4+H/2V/GEZYZ5uh0VWT4QDpT0cxiL0fH7WlnZyNdJGUcMuaegEsnGlgxt2hvQYE4Cir/rVd8E2idfVU+AnBu5PfrClK7EVNpkx5ucUCikyQeYgPYqg0DaH7fZ726Nb61ZRWXKk+xr6tpKi2geR1OaLP0GBakMxiKO3QF7PBKyssdkdi9DfO9jMz0Oopn9D7+PCs6PdTJJAnqtxP/0LPF4lHzI9baVlJ1FdmLLkQYUsZaGmLTSESlZO76DS05SLloMXa0+PRMwY0qYzNcxYhMN4fKWN3FFhDm3gfcBH6jUc8lP4y7Q4y9hG0WEMDDbxafB6nijijwUxlRRRBhevlOdrxvBY30zZrclqgVtf02LJxjv8AT0MkoKTF3Xu7q0fQlNl4ULfDoIhCxqeSRUByfRWk4aGQ7HQ+0/OVfd/I0i29nxHMAaHEpXIv38ibmDWatf/9yGFeL8umsBleqqtCN9jue1ZjIy7AfzYqZnyQcEg8lsUFgjhe93bX+UNPZYcxR4UIvz9b6YOEgbAKtjecsaVTDAwCAU70cA2G+/pQv8BAWdzxRdIzV7Mv+kO0elIT5OETMcyY+u7mXFGBghvE/eJ9MnIYtk3SC8U0QJsFujnBktyw6bu/B9gF++p8mPFsaTCi49hNZjHsx1HcHGpwen7EmjdCWK/bHRrrp43t5Pqy6sjw2wb4a4aTLIRC3T+xvsk6URRYDJw9W5PvdzP3ePpD8GNW2erJln/X0jUxK6xWGfn+Ps4FLWRANgyBRB18vJ99U6RkeVI6aMjNQ6P+aTdMynQXlYWyAbmPvlvHkeCl0vCUu74uY/HBr9nuhdPzxsGm8pwNSjQI70CYfpUccUPo6RXbK3RC1/i07igDJv6WoaLeaGLIchN20VDtXzybwTCtOtdB1ZUzl5kHkRrj6R+o52bYDJV+jv/ZAtPxTHkcH09JHs3AtZV4Axk3SbPWvAhRiL6WENmnXZZ5b+vbQikIkFOfAFV/eGf/U8SS7f2xj+YtY87tFIOoxE4DzJVqQa+Lggfb+U1Bmxf+bcQWDvq5LA2WK9XgKRbV7voZcaogtYscyjVQcd08jdOye7HZjP/u8pks+W7xOydJfjGv423dcgVq69PiRgkSyr19W7xULpS7Lthe9Kv8pLWQ6Rwl8JyzCV7NQKMsFTf/qrHwZ139JCiYUwkSoKn2shH4tHoPPJD0FwTq7rO/QelJPab8d2ywxy7iKDIDUCKWj17ezsg71fkZPGewryUs6HvMuoK5B6VbL8s2s2GQ3UvPs/+oMpUujT+RuOYW4HBicV0eUNKkRxc23uV9qY2bXz7tvsVTQig+Ag+cZbKoIq4GHTrJB4F5oNMAY82y0hJeXSTDyxUKWYkQnsIRzIxsXo9/giYm9kiAakCYSvNlkLRBytFt+0gN/mynaxlXhfwQ7y60Yt6kZzFqx04EEqX3/q7f6U/1avA0Oyl8VBrTcVfs8B4NqVal7nZayHYkC8HEEQRhzeVSHEl0ctMlEudiSQrQagWwukSRIKPp42uAEOGkxMXUvqcm90qguA9zrf27tpN0Ieh+DeJMt1x9syHx6XffrmBzSccES+7dzl0CqYQz8rBxAII+EXExiy3M53PluPyN1FXwI/Dg0ho1sntMZLXzHgxySRsXP1+L6F1FIpQ1egXvfovsCPCeecih8qOVWk1TrcQ+O9lklpnVtEfpoMmV9e34T4q541e7hf7BUQtRWhGPjrVXpwlXvfeNkw3CdoXU6rRMk9WW7Aj4IUQnxMDErF4im4oa5A4OIeO21jJczoI51bWOu+448hZv6NTZ4wWy9qguUnxl9pqxqGBEZyGLtb0hKEuune8DV7YNyA5nXYZvCsmdNGBjfbBQJ+lPCGMYIEJ5ZjiqlnQ9V2y47xvAhHQtcwvlE0lGlEcBqCMNfsbMrIwEQr+Z5w0G9g5vzyuHwQ2FFbByA6gfx8PVlZjj7Q+VrgVGZrVRIfK1wKjM1qokPlaqAA/v69G3PCXNF32eec0dzlXQLlBeXgHQFerULVWMJNUthGaKgObDeCpb0F0PKWLBMAa+6aC8+YLXoNdvsbYqGXrfSLGv9NTk16KXcO1WcIan8ixiPbB9WrcWGVejVCrCYcmivfkEOGEKal2Wq9WzRpVpeH6BYJHs5JIi4Z7QA+LutAm4Q3cT+DEl0A/kK4tmgOMO+FDp0OLXibCw/oUm5OSNXG5nv44RVh8BZhjpl1ivLQKmZRMQPFv0FBqGImT1aw9udVTdIV8q2bM+Cg1DpZV6G1BJyUyeiVzYs5JBK5n2jPKqlq1N8lXzughSSlufTgm7HfkKt1bb2Tx9L+JKlDo6kt5RgTUUtOlZUYjtZKKZS1SCM26MHRK2GC4aq8K4SITPjvEk36lYJKcWNrSd6OJ0tFA6c99KmBO47/9ZyZGK7OH3NPTCIqf/JfArpd0gH9ez0TB/vj3gP3QKDFj0jX8hzTf9de8bNrc2doofRLByKs6CAVA2D/kpBk7198yLTgVZoVhIskkOXCj/iUS1puQjYlnI0e/SVfk3JFRmEXAmm/YmB3EJpDVOt8xuufxHErBcruDTxQHGCh6K9DYSH23fL1kDodH/08k8pXTKeGeSyBogEze04aR221ih7i2xEXPdYMiyi3LKSLVS07ZDxTrRVbsIivF7E6IN8auyYleaDb+8RGgKZ8fUzzfEaVo2KrO/zjlCz6HYTeawcwv6uz+iLnIY8oqPohN+05hWkes9LngxMIw64qnNLGkhsP8e8ftn6G9Fjp3jcwqMkX1evuEG7mXq/24Ot28czk9Hqbq6NNrifbZ5m4JggnvaZBR6evwVH/T549LXq5Art/NToeUdli/HvE1DUS1S1j6XyjX8QkJ2UFRxh8DRqslrs3QLYHECZl7gwHSfd/OSlehGmlK/TRVqvtNhjKIzZnFrfIK77y12HIVcNmIyPL1nhNhpDliLoxtaV1jzfZSWHye2sYQPWNwOxU0FqovlK+RWokQ1PMGUFAAZOln/nYKMP/3gTCFKJo1bZmA5q3O1BxaCgzUASWiV/hV0bDTuSkbjgK7j73XSU3eNG21DhdrjupSoT7UopqARps3uy6yoI3+SM49mBkHLVYaf6zj1n8nyuncDS4alTIt+E0hytnUiOov/vIRNsC4260LvkyzoFQimczhMEhlBY1kBh0a1l8QFz7S8G0BfSJqnAYnj1XAfTosfFyw4dKCQetAdnzpZ+nvIfLApD8XvRffumTZo2FiznQgb0OHGvj5KK+PdidIy3Sh0T84zhktZR2d1fj99tiRAchPpK4eBqgxMIL3mVA57wbk+AZBWxw8XpC2xqQP54tsXxt6b2fk5vEC/HeFuavj2+wzj8gnfsVTOjIi5BIkr+oG5FMX0XLdX5bNnIz2JnKikdzEOA6r4ar3vwuSjkQ24/Vvr02VbACA5KbA+YsnAX1/zJvKCzvm6YQznTK1zhc9B6B6N8dBGlnoUmKcrxY36c+6xfl1IizJw9UrLIy5btpD8KVo8uCXMl00WUsUBFrS/VvksNfr4Ll+kWdjAKSLilPivHu8XMPPomF4uP7gqvAryYFvSv8c7WXhb2w6BcvtKgl6M0BrXL95XmIdbTofokMoY3XLATvpo1bUtY+V6FZwl/KB4M75IqlIS5iiSqN9yb5HIWgKZjwcXtlVFgBSspM2pT3b8Y1Vy4DL5OlmgnMDOOGvz0ZpKESj/xRoQkdl0gVzo9B7vuUkOEJu+tXuMkrF2rBZJmvQOWbzl1VXoO4Vdc1cBD1qxR9UkPcxbHo4IcDM/iLqahe6gpead9e4SzSTopeGCqeSH+wQJq1MpfF2vL3Fa7WiUUVSDG9ih5VzIJ5kyZ03TMNiDh8uog/jwW07GfaVdqnZGj/dy3SZixzCBLwT2qalU0ff0iIlvG+dz9Zk2b+p9sY3OBWRSQlUY4iu+iOLIhjNyfN/B+Pj0/E23GSsB7B1GMLNDA3j/53r2JaWeng8KGT8u/hV8URNNQs2AYzJdz6SvgD6e54Biu4CyladRzaSkahWEib6nvPTFBDSIaJoEp1Mcnxves8fYIHlDN3iepJ8cm7/ekvFpzJ2rESq6J8SwINY/u84fyhRcJj/TSxcSEJkvn+i+pxhR6D7dNwZT7MZTXYMMZ36TgPurz+ogSPcBZGHDrCXzlBcADHKn50OG+/QDcQqgFdvP8P2Ww/MapPMfYBDNrtVtUfl8hMGfUHqyke2ojfVASD8m6mzVX/2flcSVCdxR295JkNMbuEV14+Mkh8Bo5ftHv81gnOx8fMYbW7vxp/DXu4Q/BaZvEBfpt85OnpIWERNDGB4NxYKh0nx/s2tidp+8Hnqs6xUqU7FGrMTK0LRlbFVe+js9nCxh2lFhSPVwipWq3IWy57FUVGfUV1iQHTFTmBSjh6v67TjMbWPA6S4s9kCKAq+hBcDoBSgP/K+Mo+/OaJ776WtM8myq/EF3dnan1vpRcqnku05mNBEv+sEYo/ozpexaPvsBO9LzLfWAPTX3fn9+rN/bocDywZBmE5N8yR4uZRpAtlaWgALidY772KVt+CBvDnCMXtFRh4ketoLDXysjzRXCItRKFQleHcWSwfCf4+LzLYRBTUN2zpYAdjM95yDGIqE5iqAyeqlVxQOi9gRVZ5TE6aJP4hOsS/zit3y5JTZ4J4Z4s765p+UQ2aYi2yQfjUxGBT1EKk7GFRorYwPF1MCAD4VwrASW+Kfa49h8B8DPnIjz8U/koKmnxfpX7YudC7VGNIiWTCXIY0q6upO/QHsztHJFxn7tJ0yJBlkIzIS66JwtNjgKt4FsiCWPoeoXqNf+cmGXcE+0oRxQ5tR4K4G9mOQn7j69V/mS3bClFNFr6HdDOi7KtAJPIoIKWnYbMrQFztGZXJ+qUoQPR4cXwK0WA2jdjLblt7BVZ7tKUgTiVIpGlDN+xhcjeQ2XcIw2HDArhJaQQ5b0LOLgPimoF5HPyWGknNTZTvgj6b4wMvBbpEgWIfsn69P+w6kfWrlbM/BoEbXPR91+suU2ADtz2x9ZUQbmJLWkBOYWNod8frcCkW1jAOGYeH9N+bX0TMRrtG6mcfqet387Cv85RKBcbOIFCx13+kHxduiNlkUxj+vdX8XD1og4G10mKsM5ML5qXGTfom2+R5cEMd+R/P6R48NEFNWNckZUEVycBhs/c5nyrFziAroiV7kDDvV/SkvTL/v7+aTZ5Q5sGlURczUiARjVLrG3sqwWP1FSP1V+cGkM0XYXwwbHEyQ8L+qjSP/MrvnNr/N1mmvtTkLrhAQH1z38xPTjtPAHTIXZNKrSeQvsexiu0Pqgzy1xeHhsPS+Pn/3FAZ0c/S1k63ViIVkob53+hUQT5NX9Mxj3+UHdBgHhCc1DHtr9ti5EAk49GkZveDLwZlSazrhShb8H3aKpZNRLxM6foiYmJOcjtJsM8kTKEQNj7sqBB52zvsha9xe7aVC/YQDbE9s04AF4qLB2ajpUNoUiak82PmZ1v9NtTMSwgBmaaAAq92AAqLZJBueXe04l4M4r/ybZ8i84t/RTnS5v7Dypwo3BYTy2s5HlV4E5EK4iZvEKxBf1ET0rl7DgKOm4qGFFahWvE19wSzmOGbcttGrGzi+1ZdaxqDV5gvjVRyzT6UKtIFThME2Iq92S+ySxswx8kp0tLNmYvumY+28yOB8IfU6B91JGwfhIW9mMpkmDxynpD0VAIQDZ3fYiCIe27qKXlPj49VzkLEbOIDvabQ+AEskFuoH7IEEfE97m3LzpgqMAFluskEVSif22NygaplggCnh1jhOCZVIK0lYQ/F54oJvzfqkbyxdJ9zFsfAy01i4TAqZjivgKHBBreqkKPu16o4qMGHz4UpFZY5qWRwGjwZJjbcvaj17PN4NZ/g2gyfLC2CCUPS/plD/N4JMAWaSKbS4NImrfGhyjZm8QptS//+9/SY/qDJcjU2lPxsusNduY78QP2yqJ0mKAhoKOT+Vbq9+n1Jzrqsf5kr7wsDDNDkEqxdOkwdin1qnDk2zcj+mFisCReIC05T45BlfL/AHGLW52S7JzGqCNkhwVNXVSOTSFuTiJN3/Tv4IQOe21i4mGLwWXSHFpICAgNJOspLLSfhOBiLwEUm4AevcLDhGkg48des8VwNop524SMQ/NnYlMUlDfZ9MhEZUv8ukvY363zn4pDzgE/2lhbtJpejeBVW6+LSqmJfaGhwvASYbynri9OUXzifXncbgri44EkrsJ/uSFWCVnLIQ298diWMUOcWe7FS2oeZP/Q47+3Qh0H1w5K6K/94oKiJJuxF4ujIgxpmlu2SNJe+pRtyfs6AMkOMVmDZvWBZuK3vD2SgwhKC4BYe5hDE76iIM1XBJCw56EXNRCk3CZEuQPpnsEf1bGqJcO6co8753NQvd6udQgjW4oORLB8zVZNMzyVl51muFY7+mcL7caWof2O/L3vtmGW344puU5UMV+ZMvPPrpO6V2vHcFS/SZqT+X3GRyZq+Te2AKL0Olq8DvM+uStsWF5z6ZvjpBEhXwZLgNtypq0EmznxzQeAUKisJDVgncvtScDx3yVllgK1kzfG01yZTqZOlsKXJA2PAeNkOZz4piLM22i7wFuZXOQVpdhSh37G4GW6mO3mhNSe0TkVDTFFZUNMHjoOS4evSS5fF2qOR/r1Z9JHsrN65hkXY6TuDn9N8TJXmO6LGyriBwKaFYkmvJZ4jc1iko4t6OGjj/U33N07LlAumDbRXS2lYEkhzIQ1CbVOMTWxIHO7OPIex3SdmmVVZWaAvDUKRC/H5P3VyxfpKk781p24cov9U2g3IAy6AAR2kjmvPgTkikEIigL4cvhTS1ke1cbgw9gm/IYaZyZ8fUHS3mAwL4xDeQg8/1SuTH8cgWpjsGg7fQLfz8B4gpPJyBYHHJU+7s9nH1woECrgGxudl3wnJSs1Q/BODZ1CjlL5z2jKJNujnDbpui4/9/5l1Brr1n3Higmc14WlFLN/uDKFywGN5xeq47PpXJFCttPOeDO3NFOZHa5YzGYjzHMjEyF+C7FKnQlzu4ZEfQcTXlNZ38UEMYWNiRZPwO/R+d/dAjhhLjyK3OCe2lGnNSgoT0XCB/4FZ+p27YZ+CI+gfLa9YNOxGMNCRnyCK7MombCbOAHlx7l8J4/5ekqki6LUIsma+SkC4L6Yv6Lmp39F0YMdoK2b5LjA22tWdFRmj31Aalhh+d7+nbPLL4RAHdzId9JsvkX+nZR9mS2yTtPmPcUrypF2UmIjwVCjB4YnkageVrijUnsqvCQdIIfvCFybiURdvMFjTax0X+DaOwBs4T2dS0ahqskq1ErHojlyCrWRRCVItVCRoG0zqk/W5RHmkaTdUWjpUNbx0df7Z+JFgAXxXv0Nn3GmqMDjxEa7cDfxVjWOE2giIFUR06pPdZh1Wc4l3kQwIEPUPM+B3cgyZCnmRSzt3m7wAn9uvj1DyF/DfF2J+Wst/8NB3H3vHrTqPYeIXViE+Vxxiii5t1zDkJms3QqVLDrKvrM62YrU59ER7aQ81bh6Z/fH7JZV783yP/At/vlewAvIaanPs5bjMW+jgUMz0BO2TGe/iqwykafgiGDP+2TZcE6Dt7SnGGZTE13JXhgzPFHqGm6yHJtMX270F4cSY8lu9sWyhV01/DcoFJnD19AY/5mvj+xAm0yF5mQZYabALHRFUWjIKsewz3NZqwAi9pmejm6xeoBGBr3FyiuciTGGTSoMznCmgtw3WsO/jkzFEow0nO6u4qCJpdP8VmXH1K2Vf+L8h3+hO4iRk+s37vqowYdHLsmt4lhGdQ1jpiGBzqen9G920VkiAy1iC5+ZdUubbbiqKyMgiRPZozpw+CbLI6aDoXpwo4+lJSXzJZSMJgkr18GtcXlPNz8Vv53T0nhE6OaSz8M1eKtCP85+T9EekbK6vWn3ahk7nFLQGS9/01AsXGGTg6o96QjYkqjT0d8/E2jm98WIeYDgAukbQ4Dcsr1O5R/LXzVL2BoKB1Jp7ad2uLWHWcPv25dZkXDmbkiG/DZBkHJXRyNa1J+G16imlcxxvidrBSLFsoZufnqG2I2ZrqFd1EmsXQIl3ivVJyfS7Q4N3mowrQIs+ssd+DPVW7Xc5TXP2+kfTDnUo0zzxM711/kBkeqUwTm2fJ9rJQ88rhc98tQ4VJzrKruKDO44Mc9Bfez6kaD7gR17ntVn92HaTVfFZ2XLFSKZqSw0OARdxCBHGmtWRp0X7rm4f9PhycbYz9jIwS+LfeuebvP2Mlh17XUNHuurW03mA7yK8HPPrmBdj/3Yb0YdpuL82mKSHvhQYA+7TOmiwzVepUEmbI20tXMcEyHTfhhCZlm6sja+lNa/CUgGqim6qHE7UpPXt0NXN2rBHa8rvQ387ygbHZThW8B0zVJkyv8JxJi+leyYGKg44Hpyp/JPjDJd8sIlatHHRRey/1L9MVM1b2aQxIpPL3w4zC3nvdeyTNzp06eL9Rhy+SOQrRZrPvL0dWuJgCZh5ZUPuxF5ppoROfuLwCZfV1x7F24tm/0xE+zt0tl/zOJW6G/dLqBwsgxTHtMSVzXTuHUdwiZtwbNGgOwAeV12NtuxLp/f2xYrRlHdbyO+zZPCHtCM9J0YWe7ybBFCrMkm5UlaVCAQCIyZJ+8FZWfEfuJr7BJtgVDWhRG1Y5e4TMLmDzgqLFPuvpb03hh45xQy78rf2PqpkCIPOLjjQnTbVs1NzTBVBFaj86QtAv3ldJ5oNvx5WIry3ppSChzkQOtxs7z0t3aWB11iyvjplCT0xP2bUspaUmmdwh/ApR7h76EiNZBI250f+SmyMrqpeYNJjAWcGNhWQCGWt27SzR1iq0vu/euq352hl8/pK0EBW3+p9D9x+MrNLFW7PF5VpG+P1M8eJffjoy4DxClbAf/a0hmqjhLG+vU9DmOIYeRoRv9n0ApsRGqr8WeJVyI4Mt2I6KEH5JzUMCGuEVFwtvjlgdFQaMgkwUIo3J98MpRJ5BBL2BAM2wSzBKhUMgEdQ6cnuUtWRsZIxDb97MqfdemXsp+vyBhbfB+znJP7QM4+kdyq08WYrl8b9QjLWUxFXUDHm+50H2bAVMAZ3CsLioO5smF4nNsYUWpWc8UJtulddo6dRpJ6QzgNBPbPaRZmBoCE6Z7h9AZcLiccJ5pOrQzNks/Mi+xK2aRFV160/jByXLmTdBRtRFQq/knAsO+fCLvN078HjyrQKjaKW8IoVX9qu/2mtr46g8yYfWqC8gkAjDCNP/QR+DvbyN0PekGCQBIKC7D4IQ2QjzAqvxNwRxVbwDSU7ta4rBpjDP+eeeLqPlJgWqjamcykdXKNSoKVpKXNNpyom2xvA+6yw6Fdsje84CBHY3jq1SK8J6Cytpjet303gwQw3M98CT3nxYj99ta21LvbqoMfqu+XAVZwChX2djIjBMdQ57AFcByMkatjsqabu89gm4bKhZDVBcelgVkvoFOczgd99wbKubfjFfDGOXJVBBSMvKT/C2017Pbp9PQOg76hKZzhH0MXHnbOTyPzsCwurdknQzZ1Qx641RVEoG28oPwc8TRYHCJeh7BSQhW66iILODsHHjuujduJ2og1QffYToQWWcUVu+xAmtRgSpKtKglBJEilWeSH6tm4mTge0EGiNcXBzljIen84OGyfFTbVkZw4WDxQozeCLTZOa3uyO3Pbj+bfO9bfbpuqCXJ85miv9Qt8zSWP9Zc5JJ1jYBgjL8JcNmLYzZSMw1emmjQvuOu9E64igqJjKmqYldua2KyDfkrkP7TuWm6XKkPa3Ij7R1/5ixoidL4YXYrd01R1gt+Qs1edZqePLL88zXM2yIU76m2GwQOnZFZqUDmQ1doq4fzq+fVM3NTKDVivOaml0J4l/XYttKDTp17ReuWFTvV+qY0QWPicwM77iA7sRj5l4t+QQgdSmRduJcuPf1jo4JLBhYZ2lX+PZ6zOdF2xnkZnqaiu7yLasBhXRjKlY4bAMLXSHbG+nGWzkxWqGNN0Ae1ZoEanm+LGHe6ojg+TKJewr2QarNBMFRjaTvp1+Fp5bD9YmoeDMBPEQNXTG5/Iqn4itF/vCy2sxbQJjW5PR0PIyqILbs5SicVIlxDdMzzTHngDXw0UGnGyCZ2l34LIUMhJ16P9Dw8yJM9qRtVg1SVcrEdY9Xyyr52GjRJhjOUthbBkcYJaO8BXbYnY9o/ax/KNOTwZd5NuNDPVlbQdO2muuFl8AqSEqKV6VRijgACU3z9BHAaJODZe/JXxqm7PkNgvgBFsDhxYeafDtcQH+X+VNg+6HzP2DnlE8l33RXvY/A1SuPBIJFiQsmMZ5gKsYyh96RgmkePmKoVv/pXwtp/wR8vXh2WirjsgdVNWxZTHu3sXVxwIvjDoMHyhHpn24VMyNuyDcfWC8KMV4DHrKDw7lb3MI+RIhIQ8s+OSIpFxsggjl3MSSmwQHT7iMsMURpz5vqJYjDeVeKg41OjFD4VqU9dPi9/rkF8Piz3W7xxXURohNJPMyABE79YA0IWiNGsFa3BkBLxhIklE4tbNqX2avbG+zGHEHTRytrMHB6AcqF9jfu2b3c+EEg/gNyC7O8NToDxM32oM7qahHjn+mBZJ4lmqxCAS8CPAzZV2+9Q7XxF4DJjpoSgg/8atHGWHjs7TCCtLGxtCOcMAW0vk4c2jjI+d14lXmEq6i7tOgbQmKbqFTkKRdftWWjW7z7pnq6CLtD8QVTSXJ6DCztoXKL7DCmoFIhrSwSoqOSk4k+IPIqMRLSTk9MqykFpuPHabCoM5SZcwD9yG/UpyN5a0XxUrxD8+0ofGJJJUfwBcznOH+DotKoxtxh7zIXhUC4bNH8Ep6rfBzD0ozBaPQAhYQndFT/vNvsg+q/inyhfTonqntMt9b5EOf+N53pz88pHT29JY90ZPKNsvR/+ckhLIENfsqSi4eQ0zSosABgs0W9gsHn2eLWahrfTvZIGUTIg1I/Dn1nSvBql4FjPvDP5HgINVJhDkG69EpPoxQW9KTzETLqRspMyjBHjw6ZQJK+qsb94sCz8nzRHt7Bi05OVlc0xMvwKJtojCb8f2uAZhhpvVlw/G+oiP4izYxfe7ihFtsY+jk2nMChGjeP/vzBReGDEVclHmPoFAhilioIm9acejlWsyS2thnDOQFGfVUZ6dHCwqf472hDZIJF8wM6cqhQ7vFKY5XIhZ+a2V5PQ+gQy9qjPGCpGN+kLAKpPpA2jcus/+xVC6JKvrRNpDo8rcKXtV+f96wd696ci9gDC4be/M+4YwLRkBxMAAqMq4gPypYD3PJmIJQW5+CmsQkZqo2p2xw36RLn++DW8+BJiNYGtkXXMinUYMg7EsRaLTd2L7vNAGVRLH1NSG5pU1dX97gXHKdYyQx8IISyGn0hCuOYPMlUELH8yGw08XVnMv8dSdFvcZdE3tNxKeaewg/SHsZ1JOS1yJLzy9Gov0tXEhigGHJ1bhFi4/bhukFvyxGpsQH3fMQVjOalb5SOe5nLp/QQcOv0HLkh/Oh0tM966SJEAA92uRQU50uROosbm8TmCaXh6m79aJ1V3WW0lPdJEvoJ+G6SyoTiCX750KWiVNQmmabFyTRfpZfntyEqqkDCj0vOiic9+oAcSyhVkuDd9hYbdn0hjJC/LTTC0+n7OjSlxpoAA/8BsprGGOXbgXFImMvRzbI/iX8HbNIJWR3wDcpgdli3eytQkSWN6M5akw1YEwCPHaluCCTw/5z+O8ZmDHlcN5Jeu5zbdNV9N69Aq1ctztcIUILk4dLO41Ax/IdBP0kDtAWpzq5rqL12WPQILMW+/qMOd77lkFKCxCbgIzA+6iqcFnrPjRy/DUymijAG0qOdjSkPJ6H5E2OV9LM1Y1/V2zQEDuq1Ubt/DBewlSZwwpejVZPx2EVNv0IyzFq6F5nuxqDykotUmFjfNmFOqbASrAEoF2SYB6JtLOOl8WkfJ2TkcjK53I0r7/1ztECVSRTfgX6yhc7YG2/kgqNw84R+rqonZVUd52ZSHNQpCAuF2V4sjn+3izfclkjXERSYD0mlhTNGCOxavwcojVIZvUA112300H9GNZ9E5mhrUfcO4uugUe4hf730Bxx/2MyFQPWpCKZFPbMBLTHTFpnomVHJy0ip/xoluE/e8RrCkswCVc7UqY1v2hqSYhrAz7od9z7OZ6Z8vXgTLhcJUkPl55KwPdsZZRPNBNK/vBTJPRCxoQda3oqENOuz752nZpySnxYUAbJlAmvRJpBfuks/Yur+LEERkxgAI8jgkclKRjBD5tcAN/U5tFx/9p9Y/01Ve1+HrOdNjG8WMXw4fb6Aa9YIir01utDyPRIPsqPP/RmPMne3oCEbUBX+AwJLpcgz0oaZP4FoTO9LYuZSfRLOmchaPCWWbW7ri07SpXWSvcOK94/lVTLaBOzxZKxYPHMQNsKa7bXQbWhxdzEi48cnCo5vUjzclS/5Fi2OFgl15OvaFl1S6Khc5n7K6p89JGR9Erj8BhahGRtKgn3XWaQ4SHi4caD7KMb2aEfAnbRFUZ5cDUIVFSHZaZb+1i9xFs2leayf+VnLOD4vGrBD8GoAloweG1owacQIwX6XMmKpsQsNdd9pe/dG3Ethjy/Vtvm9BDu84l4jRZy0JPLv09tycXGrQokHX4VA24uHxQuGhEwvHDTE9jxvxsfTHZzhH5wbEhFpAWh7nlnfWEbNhMeZSRo1ULwazWK/fGEN+v/7sj9qs5B1tPTr00c/XPMrGpdDnmKiTI6/uiCF3EaPf9fWCsMEDz3fRnJs1W4/gf0rQHab0U+5xk8DPyfPSIOmVHeMxumt8kpfbBsJgXJWy+o2zvObcQaSAVEE/ZnwS/HdivoBzIKLnvlI71Q5RtshgIHauWGn31qVTLF6YO3VnD+H9jBPhIxV4JXBDJsmX8rWyKUEJG2qVuSWazbBZx3h9djpWA3CseGAngB/moGiXFIJWD/GQ+Zy3UXXylUacf+7KYBPONOMmwXmTeJoCyY/IWnAvPZvI/z91arGWH6q0+v6OA7K5Ob07xtjIrUnmzlxl0zjSqqYtmE7UaasB88sCDnbn2JWXye7gCq1Wh8ia6/rqL6lJ1vzAONerfuBHyDJnOqCyr0pjhV5zCVKlTs17eZtBDDYQOhD1fuGrcx0xd5FJ5iphbzOWlpkxkxI+VIRweekh+poFe3iwHtdeWPlcAv8vdKhzZwP745si4KV+ed9YAx+BOyJVH4bOc7cjgRZ9ML9NkQ1nKpxR8Ga3Hp0jGxSzm1NaF9x9zUYMd+JWiyiASnRA/lajXVWM9ce98262GUSoGbk5owVV4RNarI2KygsvXvIeFk6jlW4loFJRgYWrKqB+NOk2ARc7PzTU3Dy2CUaU5Pei80PHbI4kMgrtvuDBTmLo0V34VAUmvrhlBnkhOnCpSBlAWnm/f7plM/PV4LmjSSF2x04wtOQ9C04OZt0EPgOYAHvAV1nhtPioV4wmXM9yWJBkUBcr5eL2TVXJ2PFiAauf+eZKO2joNYYDMXajBxIdR1GfuR3lYmzEQ0CobO5ShX4zPkMRi0n48DO+uIYdSCpKmSvrEzn4dmmIEMOok2hzzTz3sdJZTu062caA3W4TQVLY0Wdyr06hYPWOkUzkScj8+0iHdPh3tqU+A0tjo2P3FXC9UM57pkx4kSxkc0PSC0uOsqusuTJzCyIQlneMQIh1t89mh+i/lcEfPRJbBdFaBabD6w7Wi7e7h1oUkK24DevRkWXOfHLn0IQJkTWk70n7J3KpDhKouHO6xaKCTNTD7nM4U6585cznjh5waZkQQO3wd49SvuKAmv7tWjQDITU/qQU20Azjb7cNwAy4m7MmCdMKepUga0eu+XvgFFoiJyAsKar+Zqsiy1n+1++TiKe9zOFrJqmMdqrggj4oRm3mrw+LY0inT/q63s6ly5fbRWazM/wxwexopzdW6C5NjGHtHDvUerWer6HYk3elz9ZSRmE0DOwo+xqrHRaWRMyDsxCv/lb8BVt2dQus6G2Z7zHH+pbq3vz7/IjZv6c/BMC3/plCXxlM3HjTBij9nBNDGxo/kRrmWsHkilvFOJJ/T8fl1mzZioioUl86PIy74+dElumMqP4W70piSfzBHzW2R+NlJ/6wZwaYf0u4+5TCQlKeOo83ti0BmCnMCVfkwvTlKHCx/U3KDvvYgpKklzrTLSYQNTEu1lCkwmpuPlTuVg9ltkND9W+NaskASF6gmRn63YGFh4AJ3vSRQ0P7ddpSCQcjNi78Uec0BWVdhqRYAx18wihFhu8BZVDsY4BKgDugoREPbbeKpjY6Ig7IVCBnJ4B6ltfdPP5hHVLJuMQLXGeDAnyhkVDr8/suI4PqwKCXGSpDV2iEhD2DZI/ZX4aUFpwpUnlDTZ0eCVYVjtkmwcWy91Ap7xNvvk9WwrcjmbYZSe+dlysUnVkSYuQZ7D3d81qY+AVbxVEmS83JpPGDGQ7DP2sD4mYmfe1DUHgk2Tv61xeSD7Xt0EzyvSTxHHVZBRWFFOec5KteyJ4u0W8qiKxHpBwLr9aphmnA2SbJGfszrG8mHXnUiDmnwbLstM4ciKAN76xyY0QysCTUJ27Rrmo208dBKAklxWkTzVepMUF50lGAvsA+/4t+z0G1fvgvtOsKU0fT+SPsgQnCoO9mwtYSsGuHds6L0aIUXg7HcCOXN1jXeJeArkuttSiaBFM3LUj95K3H3DrWlLA10ZOj3aus2PUIzOx5KHJDr5P6lH3qUsl2sGZe/y+2x6SOy7+MMcQ1M1P9PvtSvC4ABCnBsOYk93cOjjfIPRlqdzyUzJqj2aeVAcWgwnCpA6HQfXzfsC6tr59q2tGMi1SkWKcnXF1gj0FuYOYq5fwH8wbFMUSBW0xL2ZpqSyW9+rq9sAerdQa5R//jILBeHAtu/XOhh9Br4jXaCS/2n/z4LlABVrNmaBtTmzzS8GQjhT8AqfT1+/5KCwLmg0eLLJyqDuEXZVIMfanLyiJeY3et5FK3Buj0jIKbAg2ab4+t4Ik71f18fSkXR9CGanHvY9Sd65z7GEP2jxvcKfeFeO8JXsqBGb3l8PtJtKZ71Ymmx8U4ASzHRpboxo5Gi2exyzCAfxeYH7btXlVdHLgshk4JuZsMyHLihonAM30Z/sKBPl52SLNZtfArk323UF3xhecMlRkEAIGqHM0GLosnZSTBdnRPbRdpoeWJ/Hb+ZzFrT9KmWDF+mQhMoYygzDYelznsMJonVbBFAJqIDOURoh70t/n7cY/inqkQ3AzgBKBzWdZYjeeNeC4/hDLylz1wV4zdG+YZbfl0Xi2yv2+nqvcr0V6osBvuD+KfA9gXn8mJBdVqRi6EGZlkwoyArqkpucmIJtP6FJxZvfxjzGavrodS8d7pKMxfLMPay4k+3SEEB4znj9G2wqDqHDbpYy42GybplBVjm3xCLR/WBqkV4FfkCHGJPRJSdGng+SKhQ5iPzklQIYb7kdlOeSusaujY39JIfOPbFpSUoc1Sd8DOtdeLgXGNkK4wbWvCYg+1sNvD//BEvZG8LPrLjBxPAiXbKR7WLFEtjlKFaXBJFgYF2Hbum/kddi/96Q86/pUVtRan350iYr3eWu35untBwxvbsOvNbIR1bqLgJamod3rHCrIwmt61itgExkSegISXXLj0k1Y2b+757AwpDV9D7W7k5Kfe4phx2z8H8TaHBc0Lf73WamNioSjq0Rl2nG60caWvA7yBuaHUhElPhQjhpqNvzBS8oYkAybzB3FcaJQxTpk470ln9/0HWNgGL3wkj0F2QMUwEy0xQ1VQsarTnIo/LRW4oc6sBcLkDWhbQe3cerhQMHNoFcCgfYERnMWF5gUWwQmHDP02NkuIXc9avVLPxVcaSF3YgzD8sX6VScF9Xf+AWG2qNUX77T2bQ94BfAXX4blicSrxiuyybwRA4zsy7FbmNzN/970tjVt3yJN9xT+xqvxr5R4fMUCmirxT1k1F/e8bfLf/ZFfMFHaTKo3XDJmOz19+X5LrzUZw6hVofL6D8CDPffD+/OvYuU2EW4pv4cZVriHfUeqFguk9AiNN1FIn3U9GEbifWG5Csrj9JidXsYMps92DXgEYYPQxjdahXtDeuJaR+/yhnvodzoN1X11Jx38kZ+y3Lq+b0uUpsbatiuKSDzz/2QY2LnsA3VmMcQK35rgek2NDA6lP1MBCNEmQyS6pF+eeAPQh5ot8wG8uwb9XHlPh0b+jBeOXszrbtnul494D8mvjCYb5FX3NpYHNK9IgFMNYx5keyxMLNRQWgfcGGbXIrvcMa5p1oyjkxxB6mVKvNgPop5jwR+41gQUrV/zhHlTXE+MT5hcWihR2qCKvArjzm38UAl6tLKo/xvHu8paLGhm7aXe4jLhe0qOVnndAAbz0hlN+qjw1VfvFsLhTpbJHJIGMEMXrfDhjizPULuksmGC4sM12MyL5mM59z5q85mnemGKf6AbDXE675VmsV12gvxgys4EumYNL0fw9CnuVNYXJj1j0hTfnw6Ys8JiuZYqwardXNHnBIFZC2cthRi46esYc7uXcyziDcBkRuCqkn12KpzIYxzlG7OLfIT5qTHTw5YxDZNHrjovy6gPzflGoWe0LfMj9gcfUOpcUJbSpvcSNgA7vmb4OvCpPk9H53bJF4SqspBKBWKQOS+wl9q/k51QmmhzM0ngQYeol6OH/OpBJc/v9KFSkmF/oF77ed8AWc4LGu0psxCv96bt1gs7JdT70tuUtTLH5dcfL6OlvOLnVtQByU1HD/6Rx9bOVwGvwdRWXzgSeIftj+EqRYZjYMphP8gXRRPuIAQxEuHnAAAAAAAAAAA=","data:image/webp;base64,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"]};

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
          width: isAx ? 320 : 352,
          height: isAx ? 320 : 352,
          pixelSpacing: [1.0, 1.0],
          file: DEMO_REAL_SLICES[se.number][i],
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
      // Step 1: Open Study + load the demo spine scan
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
          const hfr = S.frames && S.frames[S.idx];
          S.hoverPoint = { x: Math.round(0.44 * (hfr ? hfr.w : 352)), y: Math.round(0.45 * (hfr ? hfr.h : 352)) };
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
        hideWelcome();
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
