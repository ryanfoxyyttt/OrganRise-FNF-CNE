var crtShader:CustomShader;

function create() {
    crtShader = new CustomShader("vhs");
}

function postCreate() {
    camHUD.addShader(crtShader);
    camGame.addShader(crtShader);
}