import {japanese,korean} from './locales/ja-ko.js';
export const translations={en:{skip:'Skip to model',about:'About Sophifold',studio:'SophiStudio ↗',theme:'Appearance',system:'System',light:'Light',dark:'Dark',intro:'A closer look. From every angle.',explore:'Explore the assembly',assembly:'Assembly',sidebarCopy:'The real design, ready to explore. Select a part to see how it fits.',components:'Components',search:'Find a component',waiting:'Preparing assembly…',selected:'Selected component',noSelection:'Select a part in the model',isolate:'Isolate',showAll:'Show all',display:'Display',grid:'Ground grid',edges:'Part edges',rotate:'Auto rotate',preview:'3D assembly',source:'Original STEP geometry',interactive:'Interactive view',front:'Front',side:'Side',top:'Top',reset:'Reset view',loading:'Loading Sophifold',loadingDetail:'Preparing the original assembly…',retry:'Try again',length:'X span',width:'Y span',height:'Z span',hint:'Drag to orbit · Scroll to zoom · Click to inspect',preparing:'Preparing model',units:'mm · Z up',detailHeading:'The assembly.<br>Without the guesswork.',detailCopy:'Explore Sophifold directly from its engineering model. Orbit the complete assembly, inspect individual components, and reveal the parts behind the design.',revision:'Product',cadSource:'Source assembly',geometry:'Geometry',geometryValue:'Tessellated from original CAD',note:'Dimensions are measured from the supplied CAD bounding box. This is an assembly inspection view; it does not simulate folding or verify mechanical clearances.',footer:'Sophifold · Interactive showcase',ready:'Model ready',parts:'components',empty:'No matching components',error:'Could not load the 3D model',errorDetail:'Check your connection and try again. A WebGL-capable browser is required.',downloading:'Downloading assembly',snapshot:'Save viewport image',show:'Show',hide:'Hide',isolated:'Component isolated'},zh:{skip:'跳至模型',about:'关于 Sophifold',studio:'SophiStudio ↗',theme:'外观',system:'跟随系统',light:'浅色',dark:'深色',intro:'近距离探索，每个角度皆清晰。',explore:'探索装配结构',assembly:'装配模型',sidebarCopy:'探索真实设计。选择部件，了解其在装配中的位置。',components:'部件',search:'查找部件',waiting:'正在准备装配模型…',selected:'已选部件',noSelection:'点击模型中的部件',isolate:'单独显示',showAll:'显示全部',display:'显示选项',grid:'地面网格',edges:'部件边线',rotate:'自动旋转',preview:'三维装配',source:'源自原始 STEP 几何',interactive:'交互视图',front:'正视',side:'侧视',top:'俯视',reset:'重置视角',loading:'正在加载 Sophifold',loadingDetail:'正在准备原始装配模型…',retry:'重试',length:'X 轴跨度',width:'Y 轴跨度',height:'Z 轴跨度',hint:'拖动旋转 · 滚动缩放 · 点击查看部件',preparing:'正在准备模型',units:'毫米 · Z 轴向上',detailHeading:'探索装配。<br>让结构一目了然。',detailCopy:'直接从工程模型探索 Sophifold。旋转查看完整装配，单独查看部件，逐步揭示设计的内部结构。',revision:'产品名称',cadSource:'源装配文件',geometry:'几何来源',geometryValue:'由原始 CAD 曲面网格化',note:'尺寸由所提供 CAD 模型的包围盒测得。本页面用于装配结构查看，不模拟折叠运动，也不验证机械间隙。',footer:'Sophifold · 交互展示',ready:'模型已就绪',parts:'个部件',empty:'未找到匹配部件',error:'无法加载三维模型',errorDetail:'请检查网络后重试，并使用支持 WebGL 的浏览器。',downloading:'正在下载装配模型',snapshot:'保存视口图片',show:'显示',hide:'隐藏',isolated:'已单独显示部件'}};
Object.assign(translations.en,{foldPreview:'Folding preview',foldCaption:'Two folding joints · visual preview',fold:'Fold',unfold:'Unfold',play:'Play',pause:'Pause',foldProgress:'Fold progress',screwFolder:'Hex/socket screws',hideGroup:'Hide screw group',showGroup:'Show screw group',hideShort:'Hide',showShort:'Show'});
Object.assign(translations.zh,{foldPreview:'折叠预览',foldCaption:'双关节折叠 · 视觉运动预览',fold:'折叠',unfold:'展开',play:'播放',pause:'暂停',foldProgress:'折叠进度',screwFolder:'内六角螺钉',hideGroup:'隐藏全部螺钉',showGroup:'显示全部螺钉',hideShort:'隐藏',showShort:'显示'});
translations.en.note='Dimensions follow the displayed assembly. Folding is a visual preview inferred from CAD hinges and the reference pose; motor timing and mechanical clearances are unverified.';
translations.zh.note='尺寸随当前装配姿态更新。折叠为根据 CAD 铰链和参考姿态推演的视觉预览，电机时序与机械间隙尚未验证。';
Object.assign(translations.en,{jointAngles:'Individual joint angles',angleHint:'0° upright · + forward/down · − backward',baseTilt:'Base tilt',upperBend:'Upper bend',baseAngleLabel:'Base joint angle',upperAngleLabel:'Upper joint angle',manual:'Manual',pickupTitle:'Robotic arm · cube pickup',pickupReady:'Ready',pickCube:'Pick up cube',placeCube:'Place cube',resetPickup:'Reset',pickupNote:'Reach → grip → lift. Visual demo.',pickupState_ready:'Ready',pickupState_preparing:'Positioning robot…',pickupState_preparingPlace:'Positioning robot…',pickupState_reaching:'Reaching…',pickupState_lowering:'Approaching cube…',pickupState_gripping:'Closing gripper…',pickupState_lifting:'Lifting cube…',pickupState_holding:'Holding cube',pickupState_returning:'Returning…',pickupState_placing:'Placing cube…',pickupState_releasing:'Opening gripper…',pickupState_retracting:'Retracting arm…',pickupState_complete:'Cube placed',pickupState_unreachable:'Target out of reach — reset'});
Object.assign(translations.zh,{jointAngles:'独立关节角度',angleHint:'0° 直立 · 正值前倾/下折 · 负值后倾',baseTilt:'底部关节',upperBend:'上部关节',baseAngleLabel:'底部关节角度',upperAngleLabel:'上部关节角度',manual:'手动',pickupTitle:'机械臂 · 方块抓取',pickupReady:'就绪',pickCube:'抓起方块',placeCube:'放回方块',resetPickup:'重置',pickupNote:'伸手 → 夹紧 → 抬起。视觉演示。',pickupState_ready:'就绪',pickupState_preparing:'调整姿态中…',pickupState_preparingPlace:'调整姿态中…',pickupState_reaching:'伸手中…',pickupState_lowering:'接近方块…',pickupState_gripping:'夹紧中…',pickupState_lifting:'抬起方块…',pickupState_holding:'已抓住方块',pickupState_returning:'移回中…',pickupState_placing:'放回中…',pickupState_releasing:'松开夹爪…',pickupState_retracting:'收回机械臂…',pickupState_complete:'方块已放回',pickupState_unreachable:'超出可达范围，请重置'});
export const languageChoices=Object.freeze([
 {code:'en',label:'English',htmlLang:'en'},
 {code:'zh',label:'中文',htmlLang:'zh-CN'},
 {code:'ja',label:'日本語',htmlLang:'ja'},
 {code:'ko',label:'한국어',htmlLang:'ko'}
]);
const supported=code=>languageChoices.some(item=>item.code===code)?code:'en';
let language='en';try{language=supported(localStorage.getItem('sv3-language'));}catch{}
export const t=key=>translations[language][key]||translations.en[key]||key;
export function applyLanguage(){
 document.documentElement.lang=languageChoices.find(item=>item.code===language).htmlLang;
 document.querySelectorAll('[data-i18n]').forEach(el=>{const value=t(el.dataset.i18n);if(el.dataset.i18n==='detailHeading')el.innerHTML=value;else el.textContent=value;});
 document.querySelectorAll('[data-placeholder]').forEach(el=>{el.placeholder=t(el.dataset.placeholder);el.setAttribute('aria-label',t(el.dataset.placeholder));});
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
 const selector=document.querySelector('#language');selector.value=language;selector.setAttribute('aria-label',t('languageLabel'));
 for(const [id,key]of Object.entries({'animation-speed':'animationSpeedLabel','base-angle':'baseAngleLabel','upper-angle':'upperAngleLabel','fold-progress':'foldProgress',theme:'theme',snapshot:'snapshot'}))document.querySelector('#'+id)?.setAttribute('aria-label',t(key));
 for(const [id,key]of Object.entries({snapshot:'snapshot',reset:'reset'})){const button=document.querySelector('#'+id);if(button)button.title=t(key);}
 document.dispatchEvent(new Event('languagechange'));
}
export function setLanguage(code){language=supported(code);try{localStorage.setItem('sv3-language',language);}catch{}applyLanguage();}
export function initLanguage(){const selector=document.querySelector('#language');selector.onchange=()=>setLanguage(selector.value);applyLanguage();}


Object.assign(translations.en,{startLoop:'Start loop',pauseLoop:'Pause loop',resumeLoop:'Resume loop',loopPaused:'Loop paused',pickupState_cycleWaiting:'Next cycle…',pickupState_cycleFolding:'Folding for next cycle…'});
Object.assign(translations.zh,{startLoop:'开始循环',pauseLoop:'暂停循环',resumeLoop:'继续循环',loopPaused:'循环已暂停',pickupState_cycleWaiting:'准备下一轮…',pickupState_cycleFolding:'折叠中，准备下一轮…'});

Object.assign(translations.en,{pickupState_parking:'Moving arm clear…',pickupState_retreating:'Lifting clear of table…'});
Object.assign(translations.zh,{pickupState_parking:'机械臂避让中…',pickupState_retreating:'向上离开桌面…'});

Object.assign(translations.en,{pickupState_stowing:'Stowing arm…'});
Object.assign(translations.zh,{pickupState_stowing:'收拢机械臂…'});

Object.assign(translations.en,{angleHint:'0° folded · 90° / 180° upright',foldProgress:'Unfold progress'});
Object.assign(translations.zh,{angleHint:'0° 折叠 · 90° / 180° 直立',foldProgress:'展开进度'});

Object.assign(translations.en,{speed:'Speed'});
Object.assign(translations.zh,{speed:'速度'});

Object.assign(translations.en,{pickupState_blocked:'Table clearance limit — adjust the other joint'});
Object.assign(translations.zh,{pickupState_blocked:'已到桌面避让限制，请调整另一关节'});

Object.assign(translations.en,{startLoop:'Play demo',pauseLoop:'Pause',resumeLoop:'Resume',restartDemo:'Restart',demoTitle:'Complete robot demo',demoDescription:'Drive to cube → unfold → pick up → put back → fold → drive back. Repeats automatically.',manualControls:'Manual controls',shellPosition:'Shell position',singleActions:'Single actions',manualNote:'Manual changes stop the demo. Restart plays the complete sequence.',stepDrive:'1 · Drive',stepUnfold:'2 · Unfold',stepPick:'3 · Pick up',stepPlace:'4 · Put back',stepFold:'5 · Fold',stepReturn:'6 · Return',pickupState_driving:'Driving to cube…',pickupState_returningHome:'Driving back…'});
Object.assign(translations.zh,{startLoop:'播放演示',pauseLoop:'暂停',resumeLoop:'继续',restartDemo:'重新开始',demoTitle:'完整机器人演示',demoDescription:'驶向方块 → 展开 → 抓起 → 放回 → 折叠 → 驶回。自动循环播放。',manualControls:'手动控制',shellPosition:'折叠姿态',singleActions:'单步操作',manualNote:'手动调整会停止演示。点击重新开始播放完整流程。',stepDrive:'1 · 行驶',stepUnfold:'2 · 展开',stepPick:'3 · 抓取',stepPlace:'4 · 放回',stepFold:'5 · 折叠',stepReturn:'6 · 返回',pickupState_driving:'驶向方块…',pickupState_returningHome:'返回起点…'});

Object.assign(translations.en,{demoDescription:'Drive → unfold → transfer cube A ↔ B → fold → drive back. Each cycle reverses direction.',pickAt:'Pick up at',placeAt:'Place at',placeCube:'Place at B',pickupState_returning:'Transferring cube…',pickupState_placing:'Lowering onto destination…',pickupState_complete:'Transfer complete',stepPlace:'4 · Place'});
Object.assign(translations.zh,{demoDescription:'行驶 → 展开 → 搬运方块 A ↔ B → 折叠 → 驶回。每轮切换方向。',pickAt:'抓取自',placeAt:'放置到',placeCube:'放到 B 点',pickupState_returning:'搬运方块中…',pickupState_placing:'向目标平台放下…',pickupState_complete:'搬运完成',stepPlace:'4 · 放置'});

Object.assign(translations.en,{right:'Right',left:'Left',demoDescription:'Drive → unfold → move cube from right to left → fold → return. The next cycle reverses direction.',placeCube:'Place cube',pickupState_returning:'Moving cube sideways…'});
Object.assign(translations.zh,{right:'右侧',left:'左侧',demoDescription:'行驶 → 展开 → 从右向左搬运方块 → 折叠 → 返回。下一轮反向搬运。',placeCube:'放下方块',pickupState_returning:'横向搬运方块…'});

Object.assign(translations.en,{
 intro:'A folding mobile manipulator by SophiMotion.',explore:'Discover Sophifold',exploreParts:'Explore parts',closeParts:'Close',fullscreen:'Fullscreen',exitFullscreen:'Exit fullscreen',sidebarCopy:'Browse by system. Select a part to highlight it, or hide a complete group.',
 group_chassis:'Chassis & drive',group_folding:'Folding mechanism',group_arm:'Robotic arm',group_electronics:'Electronics',group_fasteners:'Fasteners',
 detailHeading:'Compact by design.<br>Ready to reach.',detailCopy:"Sophifold combines a tracked mobile base, a two-joint folding structure and a robotic arm. It folds down for a compact profile, then unfolds to raise the arm's working position.",applications:'Explore mobile manipulation: drive to a workspace, unfold, and transfer an object between two positions. The interactive demo illustrates that sequence.',
 featureCompact:'Fold down',featureCompactCopy:'Two folding joints bring the upper structure back over the chassis.',featureReach:'Rise to work',featureReachCopy:'Both shells move upright to elevate the robotic arm.',featureMove:'Move and manipulate',featureMoveCopy:'A tracked base and gripper combine mobility with object handling.',
 videoCaption:'Folding reference · physical prototype',videoFallback:'Your browser cannot play this video.',cadMeasurements:'From the engineering model',specTitle:'Size & movement',foldedDimensions:'Folded · L × W × H',uprightHeight:'Upright height · arm at rest',jointTravel:'Folding joint travel',configuration:'Configuration',configurationValue:'Tracked base + folding structure + arm',measurementNote:'Approximate dimensions measured from the displayed CAD poses, with the arm at its CAD rest position. These are model measurements, not rated hardware specifications.',note:'Animation is a visual preview based on the CAD and reference recording. Hardware timing and mechanical clearances remain unverified.'
});
Object.assign(translations.zh,{
 intro:'SophiMotion 折叠式移动操作机器人。',explore:'了解 Sophifold',exploreParts:'探索部件',closeParts:'关闭',fullscreen:'全屏',exitFullscreen:'退出全屏',sidebarCopy:'按系统浏览部件。选择部件以高亮显示，或一键隐藏整个分组。',
 group_chassis:'底盘与驱动',group_folding:'折叠机构',group_arm:'机械臂',group_electronics:'电子系统',group_fasteners:'紧固件',
 detailHeading:'紧凑收拢。<br>展开触达。',detailCopy:'Sophifold 将履带移动底盘、双关节折叠机构和机械臂结合在一起。收拢时保持紧凑姿态，展开后抬高机械臂的工作位置。',applications:'探索移动操作：驶向工作区域、展开机构，并在两个位置之间搬运物体。交互演示展示了这一过程。',
 featureCompact:'紧凑收拢',featureCompactCopy:'两个折叠关节将上部结构收回至底盘上方。',featureReach:'展开作业',featureReachCopy:'两段外壳直立，将机械臂抬升至工作位置。',featureMove:'移动与操作',featureMoveCopy:'履带底盘与夹爪结合，完成移动和物体搬运。',
 videoCaption:'折叠参考 · 实物样机视频',videoFallback:'当前浏览器无法播放此视频。',cadMeasurements:'来自工程模型',specTitle:'尺寸与运动',foldedDimensions:'折叠尺寸 · 长 × 宽 × 高',uprightHeight:'直立高度 · 机械臂静止',jointTravel:'折叠关节行程',configuration:'结构组成',configurationValue:'履带底盘 + 折叠机构 + 机械臂',measurementNote:'尺寸由所展示的 CAD 姿态测得，为近似值，机械臂处于 CAD 初始位置。这些是模型测量值，并非硬件额定规格。',note:'动画为根据 CAD 和参考录屏制作的视觉预览，硬件时序与机械间隙尚未验证。'
});
const partNames={
 rail:['Frame rail','框架型材'],deck:['Chassis deck','底盘面板'],driveMotor:['Drive motor','驱动电机'],motorMount:['Motor mount','电机支架'],drivePart:['Drive component','驱动部件'],driveGear:['Drive gear','驱动齿轮'],driveMount:['Drive mount','驱动支架'],track:['Track assembly','履带组件'],bottomPlate:['Bottom plate','底板'],screen:['7-inch display','7 英寸显示屏'],screenMount:['Display mount','显示屏支架'],frameMount:['Frame mount','框架支架'],locknut:['M8 locknut','M8 防松螺母'],button:['LED button','LED 按钮'],buttonMount:['Button mount','按钮支架'],emergencyStop:['Emergency stop','急停按钮'],usb:['USB connector','USB 接口'],voltage:['Voltage display','电压显示器'],hingeHousing:['Hinge housing','关节外壳'],stepper:['Stepper motor','步进电机'],gearbox:['Gearbox','减速箱'],hingeCover:['Hinge cover','关节后盖'],bearing:['Bearing','轴承'],bearingConnector:['Bearing connector','轴承连接件'],motorConnector:['Motor connector','电机连接件'],mainBoard:['Main PCB','主控电路板'],auxBoard:['Auxiliary PCB','辅助电路板'],motorDriver:['Motor driver','电机驱动器'],lowerShell:['Lower folding shell','下段折叠外壳'],lowerLid:['Lower shell lid','下段外壳盖板'],upperShell:['Upper folding shell','上段折叠外壳'],shellConnector:['Shell connector','外壳连接件'],foldPart:['Folding component','折叠部件'],sensor:['Microsensor','微型传感器'],armPart:['Arm component','机械臂部件'],gripperJaw:['Gripper jaw','夹爪'],elbowPart:['Elbow component','肘关节部件'],shoulder:['Shoulder component','肩关节部件'],armBase:['Arm base','机械臂底座'],armMount:['Arm mount','机械臂安装件'],armHardware:['Arm motor hardware','机械臂电机组件'],upperLid:['Upper shell lid','上段外壳盖板']
};
for(const [key,[en,zh]] of Object.entries(partNames)){translations.en['part_'+key]=en;translations.zh['part_'+key]=zh;}


Object.assign(translations.en,{
 assemblyMode:'Assembly',shellDesigner:'Shell Designer',shellLoading:'Preparing Shell Designer…',shellError:'Shell Designer needs a WebGL-capable browser. Try reloading the page.',shellProfile:'Shell profile',shellLower:'Lower shell',shellUpper:'Upper shell',shellDimensions:'Dimensions & interfaces',shellReset:'Reset to CAD',shellDownload:'Save parameters',shellSaved:'Your lower and upper designs are saved in this browser.',shellLive:'Live parametric design',shellFit:'Fit view',shellShowLid:'Show lid',shellLidLift:'Lid separation',shellCavity:'CAD lid size',shellHingeCenters:'Hinge centers',shellLidFit:'Extra edge clearance',shellOrbit:'Drag to orbit · Scroll to zoom',shellNote:'Default dimensions reproduce the complete CAD body and lid, including the circular hinge openings and six-hole patterns. Size changes are mesh previews; confirm interfaces, wall details and strength in CAD before fabrication.',shellAdjusted:'Related dimensions were adjusted to keep holes and walls within the shell.',shellCanvasLabel:'Parametric shell preview. Drag to orbit and scroll to zoom.',
 shellParam_length:'Length',shellParam_width:'Width',shellParam_height:'Height',shellParam_wallAllowance:'Wall allowance',shellParam_lidLength:'Lid length',shellWallProfile:'Allowance over CAD walls',shellParam_mountHole:'Lid mounting hole Ø',shellParam_clearance:'Extra lid clearance',shellConcept:'Original CAD body + lid'
});
Object.assign(translations.zh,{
 assemblyMode:'装配模型',shellDesigner:'外壳设计',shellLoading:'正在准备外壳设计器…',shellError:'外壳设计器需要支持 WebGL 的浏览器，请尝试刷新页面。',shellProfile:'外壳类型',shellLower:'下段外壳',shellUpper:'上段外壳',shellDimensions:'尺寸与接口',shellReset:'还原 CAD',shellDownload:'保存参数',shellSaved:'上下段外壳的设计分别保存在当前浏览器中。',shellLive:'实时参数化设计',shellConcept:'原始 CAD 壳体与盖板',shellFit:'适应视图',shellShowLid:'显示盖板',shellLidLift:'盖板分离距离',shellCavity:'CAD 盖板尺寸',shellHingeCenters:'铰链中心距',shellLidFit:'额外边缘间隙',shellOrbit:'拖动旋转 · 滚动缩放',shellNote:'默认尺寸还原完整 CAD 壳体与盖板，包括铰链圆孔和六孔安装结构。尺寸变化为网格预览，制造前请在 CAD 中确认接口、壁厚细节及强度。',shellAdjusted:'已联动调整相关尺寸，使孔和壁厚保持在外壳范围内。',shellCanvasLabel:'参数化外壳预览。拖动旋转，滚动缩放。',
 shellParam_length:'长度',shellParam_width:'宽度',shellParam_height:'高度',shellParam_wallAllowance:'壁厚增量',shellParam_lidLength:'盖板长度',shellWallProfile:'CAD 原始壁厚增量',shellParam_mountHole:'盖板安装孔径 Ø',shellParam_clearance:'盖板额外间隙'
});

Object.assign(translations.en,{shellLengthHint:'Straight sections only. Ends and holes keep their shape; the lid length follows automatically.'});
Object.assign(translations.zh,{shellLengthHint:'仅调整直线段长度，端部和孔的形状保持不变；盖板长度自动联动。'});

Object.assign(translations.en,{shellWidthHint:'Straight interior sections only. Rounded ends and holes keep their shape; the lid follows automatically.',shellHeightHint:'Fixed end radii and circular holes. Taller shells add a straight section between the curves. Minimum 54.5 mm.'});
Object.assign(translations.zh,{shellWidthHint:'仅调整内部直线段，圆弧端部和孔的形状保持不变，盖板自动联动。',shellHeightHint:'端部圆弧半径和圆孔保持不变，增高时在上下圆弧之间增加直线段。最小高度 54.5 mm。'});

Object.assign(translations.en,{shellDownloadStep:'Download STEP',shellStepNote:'Shell + lid · millimeters. Faceted CAD matching the preview; no Fusion feature history. View separation is excluded.',shellStepPreparing:'Preparing STEP… You can keep using the preview.',shellStepReady:'STEP downloaded. Open the .step file in Fusion.',shellStepError:'Could not export a closed solid for these settings. Try Reset to CAD or reduce the adjustments, then retry.'});
Object.assign(translations.zh,{shellDownloadStep:'下载 STEP',shellStepNote:'壳体 + 盖板 · 毫米。导出与预览一致的多面 CAD，不含 Fusion 特征历史，不含视图分离距离。',shellStepPreparing:'正在生成 STEP… 您仍可操作预览。',shellStepReady:'STEP 已下载，可在 Fusion 中打开 .step 文件。',shellStepError:'当前参数无法导出封闭实体。请尝试还原 CAD 或减小调整幅度后重试。'});

Object.assign(translations.en,{shellWidthHint:'Mounting recess and six-hole bore depth stay fixed. Extra width is added between the mounting sections.',shellHeightHint:'Fixed end radii, circular holes and mounting recess depth. Taller shells add straight sections. Minimum 54.5 mm.'});
Object.assign(translations.zh,{shellWidthHint:'安装凹槽和六孔安装结构的孔深保持不变，额外宽度增加在安装结构之间。',shellHeightHint:'端部半径、圆孔和安装凹槽深度保持不变，增高时增加直线段。最小高度 54.5 mm。'});

Object.assign(translations.en,{languageLabel:'Language',animationSpeedLabel:'Animation speed',workspaceModeLabel:'Workspace mode',cameraViewsLabel:'Camera views',shellCameraViewsLabel:'Shell camera views',demoStagesLabel:'Demo stages',animationControlsLabel:'Animation controls',modelCanvasLabel:'Interactive Sophifold model. Drag to orbit, scroll to zoom. Use camera buttons for preset views.',referenceVideoLabel:'Sophifold folding reference video',cadDimensionsLabel:'CAD bounding dimensions',brandHomeLabel:'SophiMotion home'});
Object.assign(translations.zh,{languageLabel:'语言',animationSpeedLabel:'动画速度',workspaceModeLabel:'工作区模式',cameraViewsLabel:'相机视角',shellCameraViewsLabel:'外壳相机视角',demoStagesLabel:'演示步骤',animationControlsLabel:'动画控制',modelCanvasLabel:'Sophifold 交互模型。拖动旋转、滚动缩放，使用相机按钮切换预设视角。',referenceVideoLabel:'Sophifold 折叠参考视频',cadDimensionsLabel:'CAD 包围尺寸',brandHomeLabel:'SophiMotion 首页'});
translations.ja=japanese;
translations.ko=korean;
