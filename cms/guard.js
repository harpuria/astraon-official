// 편집 화면에서 저장하기 직전에 법적 문서를 검사한다. 오류를 던지면 저장되지 않는다.
// 시행된 개정판을 덮어쓰지 않게 하고, 파일 이름과 시행일을 항상 맞춘다.
CMS.registerEventListener({
  name: 'preSave',
  handler: ({ entry }) => {
    if (entry.get('collection') !== 'legal') return;
    const type = entry.getIn(['data', 'type']);
    const date = entry.getIn(['data', 'effectiveDate']) || 'draft';
    const slug = entry.get('slug');
    const isNew = entry.get('newRecord');
    // 한국 날짜 기준
    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

    let message;
    if (slug !== `${type}-${date}`) {
      message = isNew
        ? '같은 문서에 같은 시행일의 개정판이 이미 있습니다. 시행일을 바꿔 주세요.'
        : '저장된 문서의 종류와 시행일은 바꿀 수 없습니다. 문서를 복제한 뒤 새 시행일을 넣어 저장해 주세요.';
    } else if (!isNew && date !== 'draft' && date <= today) {
      message = '이미 시행된 개정판은 고칠 수 없습니다. 문서를 복제한 뒤 새 시행일을 넣어 저장해 주세요.';
    }
    // 편집 화면이 이 문구를 오류창에 보여 준다.
    if (message) throw new Error(message);
  },
});
