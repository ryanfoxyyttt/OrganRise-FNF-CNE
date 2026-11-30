var vhsShader:CustomShader;
var crtShader:CustomShader;

function create() {
    vhsShader = new CustomShader("vhs");
    crtShader = new CustomShader("tvcrt");
}

function postCreate() {
    camHUD.addShader(vhsShader);
    camGame.addShader(vhsShader);
    camHUD.addShader(crtShader);
    camGame.addShader(crtShader);
}