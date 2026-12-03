var paper:FlxSprite;

function postCreate() {
    bf.visible = false;
    paper = stage.getSprite("paper");

    remove(dad, true);
    insert(members.indexOf(paper) + 1, dad);

    dad.shader = null;
}
