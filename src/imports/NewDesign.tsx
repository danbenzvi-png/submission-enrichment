import svgPaths from "./svg-1gvh1cjfvg";
import imgContent from "../assets/36af66e4e832c1b3130e682dbeff35e4f936797a.png";
import imgImage7 from "../assets/995205856137a5d7684ccf3fbeb3f7c34772056b.png";

function TForNewTorchLogo() {
  return (
    <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[13px] left-1/2 top-[calc(50%+0.5px)] w-[12px]" data-name="T for new torch logo 1">
      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 13">
        <g clipPath="url(#clip0_91_2288)" id="T for new torch logo 1">
          <g id="Vector">
            <path d="M12 0H0V0.892548H12V0Z" fill="var(--fill-0, white)" />
            <path d={svgPaths.p1d303e80} fill="var(--fill-0, white)" />
            <path d={svgPaths.p105d62f0} fill="var(--fill-0, white)" />
          </g>
        </g>
        <defs>
          <clipPath id="clip0_91_2288">
            <rect fill="white" height="13" width="12" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Content() {
  return (
    <div className="overflow-clip relative rounded-[9999px] shrink-0 size-[24px]" data-name="Content">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[9999px] size-full" src={imgContent} />
      <TForNewTorchLogo />
    </div>
  );
}

function Logomark24X() {
  return (
    <div className="content-stretch flex items-start relative shrink-0 size-[24px]" data-name="Logomark/24x24">
      <Content />
    </div>
  );
}

function Frame8() {
  return (
    <div className="content-stretch flex items-center justify-center pt-[4px] relative shrink-0">
      <p className="font-['PP_Woodland:Bold',sans-serif] leading-[18px] not-italic relative shrink-0 text-[16px] text-white">Torch</p>
    </div>
  );
}

function Logo() {
  return (
    <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center min-h-px min-w-px relative" data-name="Logo">
      <Logomark24X />
      <Frame8 />
    </div>
  );
}

function ButtonCloseX() {
  return (
    <div className="content-stretch flex items-center justify-center overflow-clip p-[8px] relative rounded-[8px] shrink-0 size-[16px]" data-name="Button close X">
      <div className="overflow-clip relative shrink-0 size-[14px]" data-name="pin-01">
        <div className="absolute inset-[8.33%_21.17%]" data-name="Icon">
          <div className="absolute inset-[-5.96%_-8.62%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.46427 13.0583">
              <path d={svgPaths.p22f50e00} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.39167" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Buttons() {
  return (
    <div className="content-stretch flex items-center relative shrink-0 size-[16px]" data-name="buttons">
      <ButtonCloseX />
    </div>
  );
}

function XClose() {
  return (
    <div className="relative shrink-0 size-[14px]" data-name="x-close">
      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14 14">
        <g id="x-close">
          <path d={svgPaths.p20338540} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function ButtonCloseX1() {
  return (
    <div className="content-stretch flex items-center justify-center overflow-clip p-[8px] relative rounded-[8px] shrink-0 size-[16px]" data-name="Button close X">
      <XClose />
    </div>
  );
}

function Frame() {
  return (
    <div className="content-stretch flex gap-[8px] items-center justify-end relative shrink-0 w-[140px]">
      <Buttons />
      <ButtonCloseX1 />
    </div>
  );
}

function Close() {
  return (
    <div className="content-stretch flex gap-[68px] items-center relative shrink-0 w-full" data-name="Close">
      <Logo />
      <Frame />
    </div>
  );
}

function Frame15() {
  return (
    <div className="content-stretch flex items-center relative shrink-0 w-[188px]">
      <div className="content-stretch flex items-center justify-center overflow-clip p-[8px] relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="expand-06">
          <div className="absolute inset-[12.5%]" data-name="Icon">
            <div className="absolute inset-[-5.56%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                <path d={svgPaths.p228bc9c0} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex items-center justify-center overflow-clip p-[8px] relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="edit-05">
          <div className="absolute inset-[7.83%_7.83%_8.33%_8.33%]" data-name="Icon">
            <div className="absolute inset-[-4.97%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.4344 18.4344">
                <path d={svgPaths.pdf9b3c0} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame1() {
  return (
    <div className="content-stretch flex items-center justify-between relative shrink-0 w-full">
      <Frame15 />
      <div className="content-stretch flex items-center justify-center overflow-clip p-[8px] relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="menu-01">
          <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
            <div className="absolute inset-[-8.33%_-5.56%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 11.6667">
                <path d={svgPaths.p2a27e2c0} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FullNewTorchLogo() {
  return (
    <div className="h-[60px] overflow-clip relative shrink-0 w-[126px]" data-name="full new torch logo">
      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 125.998 60">
        <g id="Layer 1">
          <g id="Group">
            <path d={svgPaths.p12820100} fill="var(--fill-0, #050505)" id="Vector" />
            <path d={svgPaths.p2bf74c00} fill="var(--fill-0, #050505)" id="Vector_2" />
            <path d={svgPaths.p502d900} fill="var(--fill-0, #050505)" id="Vector_3" />
            <path d={svgPaths.p271eb100} fill="var(--fill-0, #050505)" id="Vector_4" />
            <path d={svgPaths.p23077500} fill="var(--fill-0, #050505)" id="Vector_5" />
            <path d={svgPaths.p2b82b8b0} fill="var(--fill-0, #050505)" id="Vector_6" />
            <path d={svgPaths.p22707e80} fill="var(--fill-0, #050505)" id="Vector_7" />
            <path d={svgPaths.p1853a140} fill="var(--fill-0, #050505)" id="Vector_8" />
            <path d={svgPaths.p1d480400} fill="var(--fill-0, #050505)" id="Vector_9" />
            <path d={svgPaths.p20bdef00} fill="var(--fill-0, #050505)" id="Vector_10" />
            <path d={svgPaths.p25e6d400} fill="var(--fill-0, #050505)" id="Vector_11" />
            <path d={svgPaths.p948aa00} fill="var(--fill-0, #050505)" id="Vector_12" />
          </g>
          <path d={svgPaths.pb699200} fill="var(--fill-0, #020202)" id="Vector_13" />
          <path d={svgPaths.p79173f0} fill="var(--fill-0, black)" id="Vector_14" />
          <path d={svgPaths.p1410b00} fill="var(--fill-0, black)" id="Vector_15" />
          <path d={svgPaths.p17ce2600} fill="var(--fill-0, black)" id="Vector_16" />
          <path d={svgPaths.p6b77500} fill="var(--fill-0, #020202)" id="Vector_17" />
          <g id="Group_2">
            <path d={svgPaths.p1c537780} fill="var(--fill-0, black)" id="Vector_18" />
            <path d={svgPaths.p1d737080} fill="var(--fill-0, black)" id="Vector_19" />
          </g>
        </g>
      </svg>
    </div>
  );
}

function Frame12() {
  return (
    <div className="content-stretch flex flex-col items-center justify-center pb-[24px] relative shrink-0 w-full">
      <FullNewTorchLogo />
    </div>
  );
}

function Frame13() {
  return (
    <div className="content-stretch flex h-full items-start relative shrink-0">
      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="summarize">
        <div className="absolute inset-[16.67%_12.5%]" data-name="Icon">
          <div className="absolute inset-[-5.21%_-4.63%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.6667 17.6667">
              <path d={svgPaths.p4bef680} id="Icon" stroke="var(--stroke-0, #7D5EBA)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame3() {
  return (
    <div className="content-stretch flex gap-[4px] items-end relative shrink-0 w-full">
      <p className="flex-[1_0_0] font-['Commissioner:Regular',sans-serif] font-normal leading-[18px] min-h-px min-w-px not-italic relative text-[#344054] text-[14px] whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Get a legal overview in seconds
      </p>
    </div>
  );
}

function TextAndSupportingText() {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px min-w-px relative" data-name="Text and supporting text">
      <p className="font-['Commissioner:SemiBold',sans-serif] font-semibold leading-[18px] not-italic relative shrink-0 text-[#101828] text-[14px] w-full whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Summarize this page
      </p>
      <Frame3 />
    </div>
  );
}

function Frame14() {
  return (
    <div className="content-stretch flex h-full items-start relative shrink-0">
      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="target-04">
        <div className="absolute inset-[8.33%]" data-name="Icon">
          <div className="absolute inset-[-4.17%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.6667 21.6667">
              <path d={svgPaths.p1f845d00} id="Icon" stroke="var(--stroke-0, #7D5EBA)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame4() {
  return (
    <div className="content-stretch flex gap-[4px] items-end relative shrink-0 w-full">
      <p className="flex-[1_0_0] font-['Commissioner:Regular',sans-serif] font-normal leading-[18px] min-h-px min-w-px not-italic relative text-[#344054] text-[14px] whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Get a legal overview in seconds
      </p>
    </div>
  );
}

function TextAndSupportingText1() {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px min-w-px relative" data-name="Text and supporting text">
      <p className="font-['Commissioner:SemiBold',sans-serif] font-semibold leading-[18px] not-italic relative shrink-0 text-[#101828] text-[14px] w-full whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Extract Legal Analysis
      </p>
      <Frame4 />
    </div>
  );
}

function Frame16() {
  return (
    <div className="content-stretch flex h-full items-start relative shrink-0">
      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="folder">
        <div className="absolute inset-[12.5%_8.33%]" data-name="Icon">
          <div className="absolute inset-[-4.63%_-4.17%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.6667 19.6668">
              <path d={svgPaths.p1c1605c0} id="Icon" stroke="var(--stroke-0, #7D5EBA)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame5() {
  return (
    <div className="content-stretch flex gap-[4px] items-end relative shrink-0 w-full">
      <p className="flex-[1_0_0] font-['Commissioner:Regular',sans-serif] font-normal leading-[18px] min-h-px min-w-px not-italic relative text-[#344054] text-[14px] whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Go to your folders
      </p>
    </div>
  );
}

function TextAndSupportingText2() {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px min-w-px relative" data-name="Text and supporting text">
      <p className="font-['Commissioner:SemiBold',sans-serif] font-semibold leading-[18px] not-italic relative shrink-0 text-[#101828] text-[14px] w-full whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Reflect and dive into your work
      </p>
      <Frame5 />
    </div>
  );
}

function Frame17() {
  return (
    <div className="content-stretch flex h-full items-start relative shrink-0">
      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="clock-rewind">
        <div className="absolute inset-[12.5%_5.42%_12.5%_12.5%]" data-name="Icon">
          <div className="absolute inset-[-4.63%_-4.23%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.3666 19.6667">
              <path d={svgPaths.p3effd7e0} id="Icon" stroke="var(--stroke-0, #7D5EBA)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame6() {
  return (
    <div className="content-stretch flex gap-[4px] items-end relative shrink-0 w-full">
      <p className="flex-[1_0_0] font-['Commissioner:Regular',sans-serif] font-normal leading-[18px] min-h-px min-w-px not-italic relative text-[#344054] text-[14px] whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Check your history
      </p>
    </div>
  );
}

function TextAndSupportingText3() {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px min-w-px relative" data-name="Text and supporting text">
      <p className="font-['Commissioner:SemiBold',sans-serif] font-semibold leading-[18px] not-italic relative shrink-0 text-[#101828] text-[14px] w-full whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Continue where you left off
      </p>
      <Frame6 />
    </div>
  );
}

function Frame2() {
  return (
    <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full">
      <div className="bg-[#f9fafb] relative rounded-[12px] shrink-0 w-full" data-name="Quick actions/Default">
        <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[12px] items-center px-[16px] py-[12px] relative w-full">
            <div className="flex flex-row items-center self-stretch">
              <Frame13 />
            </div>
            <TextAndSupportingText />
          </div>
        </div>
      </div>
      <div className="bg-[#f9fafb] relative rounded-[12px] shrink-0 w-full" data-name="Quick actions/Default">
        <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[12px] items-center px-[16px] py-[12px] relative w-full">
            <div className="flex flex-row items-center self-stretch">
              <Frame14 />
            </div>
            <TextAndSupportingText1 />
          </div>
        </div>
      </div>
      <div className="bg-[#f9fafb] relative rounded-[12px] shrink-0 w-full" data-name="Quick actions/Default">
        <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[12px] items-center px-[16px] py-[12px] relative w-full">
            <div className="flex flex-row items-center self-stretch">
              <Frame16 />
            </div>
            <TextAndSupportingText2 />
          </div>
        </div>
      </div>
      <div className="bg-[#f9fafb] relative rounded-[12px] shrink-0 w-full" data-name="Quick actions/Default">
        <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[12px] items-center px-[16px] py-[12px] relative w-full">
            <div className="flex flex-row items-center self-stretch">
              <Frame17 />
            </div>
            <TextAndSupportingText3 />
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame9() {
  return (
    <div className="relative shrink-0 w-full">
      <div className="content-stretch flex flex-col items-start pt-[24px] px-[16px] relative w-full">
        <Frame2 />
      </div>
    </div>
  );
}

function Body1() {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-end min-h-px min-w-px pt-[24px] relative w-[328px]" data-name="body">
      <Frame12 />
      <Frame9 />
    </div>
  );
}

function Body() {
  return (
    <div className="bg-white content-stretch flex flex-col h-[551px] items-center relative rounded-tl-[20px] rounded-tr-[20px] shrink-0 w-full" data-name="Body">
      <div className="h-[48px] relative rounded-tl-[20px] rounded-tr-[20px] shrink-0 w-full" data-name="Body/Header">
        <div className="flex flex-col items-center justify-center size-full">
          <div className="content-stretch flex flex-col items-center justify-center pl-[8px] pr-[12px] py-[8px] relative size-full">
            <Frame1 />
          </div>
        </div>
      </div>
      <Body1 />
    </div>
  );
}

function TextPadding() {
  return (
    <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
      <p className="font-['Commissioner:Medium',sans-serif] font-medium leading-[14px] not-italic relative shrink-0 text-[#344054] text-[12px]" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Key Insights
      </p>
    </div>
  );
}

function TextPadding1() {
  return (
    <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
      <p className="font-['Commissioner:Medium',sans-serif] font-medium leading-[14px] not-italic relative shrink-0 text-[#344054] text-[12px]" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        Violations
      </p>
    </div>
  );
}

function Frame11() {
  return (
    <div className="content-stretch flex gap-[12px] items-center relative shrink-0">
      <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <div className="content-stretch flex gap-[4px] items-center justify-center overflow-clip px-[12px] py-[6px] relative rounded-[inherit]">
          <div className="overflow-clip relative shrink-0 size-[16px]" data-name="summarize">
            <div className="absolute inset-[16.67%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-7.81%_-6.94%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.6667 12.3333">
                  <path d={svgPaths.p33df5800} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                </svg>
              </div>
            </div>
          </div>
          <TextPadding />
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </div>
      <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <div className="content-stretch flex gap-[4px] items-center justify-center overflow-clip px-[12px] py-[6px] relative rounded-[inherit]">
          <div className="overflow-clip relative shrink-0 size-[16px]" data-name="target-04">
            <div className="absolute inset-[8.33%]" data-name="Icon">
              <div className="absolute inset-[-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 15">
                  <path d={svgPaths.p1096cc40} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                </svg>
              </div>
            </div>
          </div>
          <TextPadding1 />
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </div>
    </div>
  );
}

function Frame18() {
  return (
    <div className="content-stretch flex items-center justify-end pl-[4px] relative shrink-0 w-[56.5px]">
      <div className="relative shrink-0 size-[16px]" data-name="Action icon">
        <div className="absolute inset-0 overflow-clip" data-name="clock">
          <div className="absolute inset-[8.33%]" data-name="Icon">
            <div className="absolute inset-[-5%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.6667 14.6667">
                <path d={svgPaths.p10bc1580} id="Icon" stroke="var(--stroke-0, #7D5EBA)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionsAll() {
  return (
    <div className="relative shrink-0 w-full" data-name="Actions all">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[16px] py-[12px] relative w-full">
          <Frame11 />
          <Frame18 />
        </div>
      </div>
    </div>
  );
}

function BadgeLink() {
  return (
    <div className="bg-[#f9fafb] content-stretch flex gap-[8px] items-center pl-[4px] pr-[6px] py-[4px] relative rounded-[4px] shrink-0" data-name="Badge / Link">
      <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px]" />
      <div className="relative shrink-0 size-[14px]" data-name="image 7">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage7} />
      </div>
      <p className="font-['Commissioner:Regular',sans-serif] font-normal h-[14px] leading-[12px] not-italic overflow-hidden relative shrink-0 text-[#344054] text-[10px] text-ellipsis w-[100px] whitespace-nowrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
        temu-terms-of-use
      </p>
      <div className="overflow-clip relative shrink-0 size-[12px]" data-name="x-close">
        <div className="absolute inset-1/4" data-name="Icon">
          <div className="absolute inset-[-12.5%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 7.5 7.5">
              <path d={svgPaths.p2418cd00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame10() {
  return (
    <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-h-px min-w-px relative">
      <div className="relative shrink-0 size-[16px]" data-name="Action icon">
        <div className="absolute inset-0 overflow-clip" data-name="plus">
          <div className="absolute inset-[20.83%]" data-name="Icon">
            <div className="absolute inset-[-7.14%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 10.6667 10.6667">
                <path d={svgPaths.p386a9f40} id="Icon" stroke="var(--stroke-0, #7D5EBA)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Actions() {
  return (
    <div className="content-stretch flex gap-[10px] items-center justify-end relative shrink-0 w-full" data-name="actions">
      <Frame10 />
      <div className="content-stretch flex items-center justify-center overflow-clip p-[8px] relative rounded-[8px] shrink-0 size-[24px]" data-name="Button close X">
        <div className="overflow-clip relative shrink-0 size-[16px]" data-name="send-03">
          <div className="absolute inset-[14.3%_11.33%_14.3%_9.78%]" data-name="Icon">
            <div className="absolute inset-[-7.31%_-6.61%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.2935 13.0941">
                <path d={svgPaths.p2b433d40} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.67" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Input() {
  return (
    <div className="bg-white relative rounded-[8px] shrink-0 w-full" data-name="Input">
      <div className="overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-start pb-[6px] pt-[12px] px-[12px] relative w-full">
          <BadgeLink />
          <p className="font-['Commissioner:Regular',sans-serif] font-normal leading-[18px] min-w-full not-italic relative shrink-0 text-[#101828] text-[14px] w-[min-content] whitespace-pre-wrap" style={{ fontVariationSettings: "'FLAR' 0, 'VOLM' 0" }}>
            Would this clause hold up if someone suffered a physical injury from a product purchased on this website?
          </p>
          <Actions />
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[#7d5eba] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(197,184,168,0.05),0px_0px_0px_4px_rgba(197,184,168,0.24)]" />
    </div>
  );
}

function InputWithLabel() {
  return (
    <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-name="Input with label">
      <Input />
    </div>
  );
}

function TextareaExtenstion() {
  return (
    <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-name="Textarea extenstion">
      <InputWithLabel />
    </div>
  );
}

function Frame7() {
  return (
    <div className="relative shrink-0 w-full">
      <div className="flex flex-col items-center justify-center size-full">
        <div className="content-stretch flex flex-col items-center justify-center pb-[16px] px-[16px] relative w-full">
          <TextareaExtenstion />
        </div>
      </div>
    </div>
  );
}

function ComponentChat() {
  return (
    <div className="bg-[#fbfaf8] content-stretch flex flex-col items-start relative rounded-bl-[20px] rounded-br-[20px] shrink-0 w-full" data-name="Component / Chat">
      <div className="bg-[#d0d5dd] h-px shrink-0 w-full" />
      <ActionsAll />
      <Frame7 />
    </div>
  );
}

function DarrowX() {
  return (
    <div className="bg-[#182230] h-[760px] relative shrink-0 w-full" data-name="Darrow-x">
      <div className="flex flex-col items-center size-full">
        <div className="content-stretch flex flex-col items-center pb-[8px] px-[8px] relative size-full">
          <Body />
          <ComponentChat />
        </div>
      </div>
    </div>
  );
}

export default function NewDesign() {
  return (
    <div className="content-stretch flex flex-col items-start relative size-full" data-name="New design">
      <div className="bg-[#182230] relative shrink-0 w-full" data-name="Header">
        <div className="content-stretch flex flex-col items-start px-[10px] py-[8px] relative w-full">
          <Close />
        </div>
      </div>
      <DarrowX />
    </div>
  );
}