import flixel.tweens.FlxTween;
import flixel.tweens.FlxEase;

var paperClone:Character;
var paper:FlxSprite;

function postCreate() {
    bf.visible = false;
    paper = stage.getSprite("paper");

    paperClone = new Character(dad.x, dad.y, dad.curCharacter, false);
    insert(members.indexOf(paper) + 1, paperClone);
    strumLines.members[0].characters.push(paperClone);
}

function stepHit(curStep:Int) {
    if (curStep == 390) {
        FlxTween.tween(paperClone, { alpha: 0 }, 0.64, { ease: FlxEase.quadInOut });
    }
    if (curStep == 410) {
        FlxTween.tween(paper, { y: 3800 }, 0.16, { ease: FlxEase.quadInOut });
    }
    if (curStep == 450) {
        strumLines.members[0].characters.remove(paperClone);
        remove(paper);
        paper.destroy();
        paper = null;
        remove(paperClone);
        paperClone.destroy();
        paperClone = null;
            if (paper == null && paperClone == null) {
                trace("paper and paperClone is null");
            } else {
                trace("paper and paperClone is not null");
            }
    }
}
