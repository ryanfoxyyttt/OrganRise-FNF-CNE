var crtShader:CustomShader;

function create() {
    crtShader = new CustomShader("vhs-crt");
}

function postCreate() {
    camHUD.addShader(crtShader);
    camGame.addShader(crtShader);
}