var uiElements:Array;
var icons:Array;

function postCreate() {
    uiElements = [healthBar, healthBarBG, scoreTxt, missesTxt, accuracyTxt];

    icons = [iconP1, iconP2];

    for (element in uiElements) {
        element.x += 300;
        element.alpha = 0;
    }

    for (icon in icons) {
        icon.alpha = 0;
    }
}

function onSongStart() {
    for (element in uiElements) {
        FlxTween.tween(element, {alpha: 1}, 0.5, { ease: FlxEase.quadInOut });
    }

    for (icon in icons) {
        FlxTween.tween(icon, {alpha: 1}, 0.5, { ease: FlxEase.quadInOut });
    }
}