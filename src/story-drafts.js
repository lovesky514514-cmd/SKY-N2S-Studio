// Authored offline narrative templates, not LLM prose. No fabricated production resources.
// Each beat has an explicit subject/action that can be edited before filming.
const patterns={
 choice:[['站着反复默念两个选择。','我得选一个。','站立'],['低头思索片刻，摇摆不定。','如果选错了呢？','站立'],['点头，向前走出一步。','就这样吧。','点头']],
 mystery:[['走进场地，停下观察周围。','刚才不是这样的。','走进'],['站着仔细观察，再回头确认。','原来我漏掉了一件事。','站立'],['点头，独自说出新的理解。','现在说得通了。','点头']],
 reverse:[['站着对自己说出最初的判断。','我原本以为是这样。','说话'],['走向另一侧，换一个观察角度。','换个位置看看。','走向'],['点头，承认之前的判断太早。','我应该再想一想。','点头']],
 deadline:[['走进场地，迅速停下。','时间不多了。','走进'],['站着自言自语，重新决定下一步。','原来的计划不行。','说话'],['向前走去，不再犹豫。','先把能做的做完。','走向']],
 parallel:[['站立，平静地说出自己习惯的做法。','以前总是这样。','说话'],['转向另一侧，尝试不同方向。','这次换一种方式。','转身'],['重新站稳，点头确认新的决定。','原来可以不一样。','点头']],
 absence:[['走进熟悉的场地，停下。','好像少了什么。','走进'],['站着回忆，轻声说出想念的理由。','我终于明白了。','说话'],['慢慢走离原处。','我会记住。','走出']],
 exchange:[['站着，练习说出自己的请求。','我可以先开口。','说话'],['招手，尝试向镜头外表达友好。','你好。','招手'],['点头，接受自己可以主动改变。','今天就从这里开始。','点头']],
 loop:[['站着说出一句平常的话。','又是这样的一天。','说话'],['走向另一边，停下重新观察。','等一下。','走向'],['回到平静站姿，重新说出开场那句话。','又是这样的一天。','站立']]
};
export function draftBeat(structure,index,character,theme){
 const [action,line,motion]=patterns[structure][index];
 const prefix=index===0?'围绕「'+String(theme).slice(0,100)+'」展开独角戏。':'';
 return {action:prefix+character+'：'+action,dialogue:character+'：'+line,note:character+motion};
}
