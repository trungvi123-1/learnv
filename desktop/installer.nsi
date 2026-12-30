; Bộ cài LearnV cho Windows 10/11 64-bit. Cài cho riêng người dùng, không cần quyền quản trị.
Unicode true
Target amd64-unicode
SetCompressor /SOLID lzma
!include MUI2.nsh
!define DIR "$LOCALAPPDATA\Programs\LearnV"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\LearnV"
Name "LearnV"
OutFile "${OUT}"
RequestExecutionLevel user
InstallDir "${DIR}"
ShowInstDetails nevershow
ShowUninstDetails nevershow
BrandingText "LearnV"
VIProductVersion "9.0.0.0"
VIAddVersionKey ProductName "LearnV"
VIAddVersionKey FileDescription "LearnV"
VIAddVersionKey FileVersion "9.0.0"
VIAddVersionKey LegalCopyright "LearnV"
!define MUI_ICON "${ICO}"
!define MUI_UNICON "${ICO}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\LearnV.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Vietnamese"
LangString BUSY ${LANG_ENGLISH} "LearnV is running. Close it, then click Retry."
LangString BUSY ${LANG_VIETNAMESE} "LearnV đang mở. Hãy đóng LearnV rồi bấm Thử lại."

!macro Free
  ; Tệp đang chạy thì không mở để ghi được
  ${Do}
    IfFileExists "${DIR}\LearnV.exe" 0 +8
    ClearErrors
    FileOpen $0 "${DIR}\LearnV.exe" a
    IfErrors 0 +4
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(BUSY)" /SD IDCANCEL IDRETRY +2
    Abort
    Goto +3
    FileClose $0
    ${ExitDo}
  ${Loop}
!macroend

Function .onInit
  StrCpy $INSTDIR "${DIR}"
FunctionEnd
Function un.onInit
  StrCpy $INSTDIR "${DIR}"
FunctionEnd

Section
  !insertmacro Free
  RMDir /r "${DIR}\resources"
  SetOutPath "${DIR}"
  File /r "${SRC}${SEP}*"
  WriteUninstaller "${DIR}\Uninstall.exe"
  CreateShortCut "$DESKTOP\LearnV.lnk" "${DIR}\LearnV.exe"
  CreateShortCut "$SMPROGRAMS\LearnV.lnk" "${DIR}\LearnV.exe"
  WriteRegStr HKCU "${UN}" DisplayName "LearnV"
  WriteRegStr HKCU "${UN}" DisplayVersion "9.0.0"
  WriteRegStr HKCU "${UN}" Publisher "LearnV"
  WriteRegStr HKCU "${UN}" DisplayIcon "${DIR}\LearnV.exe"
  WriteRegStr HKCU "${UN}" UninstallString '"${DIR}\Uninstall.exe"'
  WriteRegDWORD HKCU "${UN}" NoModify 1
  WriteRegDWORD HKCU "${UN}" NoRepair 1
SectionEnd

Section Uninstall
  !insertmacro Free
  ; Chỉ gỡ chương trình. Dữ liệu học ở %APPDATA%\LearnV được giữ lại.
  Delete "$DESKTOP\LearnV.lnk"
  Delete "$SMPROGRAMS\LearnV.lnk"
  DeleteRegKey HKCU "${UN}"
  SetOutPath "$TEMP"
  RMDir /r "$LOCALAPPDATA\Programs\LearnV"
SectionEnd
