import type { CmsConfig, Field } from '@sveltia/cms';

// 편집 항목은 src/content.config.ts의 형식과 맞춘다. 한쪽을 바꾸면 다른 쪽도 바꾼다.

const both = (name: string, label: string, options: Record<string, unknown> = {}): Field =>
  ({
    name,
    label,
    widget: 'object',
    fields: [
      { name: 'en', label: '영어', widget: 'string', ...options },
      { name: 'ko', label: '한국어', widget: 'string', ...options },
    ],
  }) as Field;

const long = { widget: 'text' };

const imageKind: Field = {
  name: 'kind',
  label: '이미지 종류',
  widget: 'select',
  hint: '콘셉트 아트를 고르면 사이트에 "콘셉트 아트"라고 표시됩니다.',
  options: [
    { label: '콘셉트 아트', value: 'concept' },
    { label: '공식 이미지', value: 'official' },
  ],
  default: 'concept',
};

const image: Field = { name: 'src', label: '이미지', widget: 'image', accept: '.png,.jpg,.jpeg,.webp' };

const published = (hint: string): Field => ({
  name: 'published',
  label: '사이트에 공개',
  widget: 'boolean',
  default: false,
  required: false,
  i18n: 'duplicate',
  hint,
});

const text = (name: string, label: string): Field => ({ name, label, widget: 'string', i18n: true });
const paragraph = (name: string, label: string): Field => ({ name, label, widget: 'text', i18n: true });

const body: Field = {
  name: 'body',
  label: '본문',
  widget: 'richtext',
  i18n: true,
  buttons: ['bold', 'italic', 'link', 'heading-two', 'heading-three', 'bulleted-list', 'numbered-list'],
  editor_components: [],
};

const copy = (name: string, label: string, icon: string, fields: Field[]) => ({
  name,
  label,
  icon,
  file: `src/content/copy/{{locale}}/${name}.json`,
  i18n: true,
  fields,
});

export const cmsConfig: CmsConfig = {
  load_config_file: false,
  // 웹에서 저장하면 main 브랜치에 바로 커밋된다. 로그인 서버가 없으므로 GitHub 액세스 토큰만 받는다.
  backend: {
    name: 'github',
    repo: 'harpuria/astraon-official',
    branch: 'main',
    auth_methods: ['token'],
  },
  app_title: '아스트라온 콘텐츠 관리',
  show_preview_links: false,
  media_folder: 'src/assets/art',
  media_libraries: { default: { config: { max_file_size: 10_485_760, slugify_filename: true } } },
  output: { omit_empty_optional_fields: true },
  slug: { encoding: 'ascii', clean_accents: true },
  i18n: { structure: 'multiple_folders', locales: ['ko', 'en'], default_locale: 'ko' },
  editor: { preview: false },
  collections: [
    {
      name: 'games',
      label: '게임',
      label_singular: '게임',
      icon: 'sports_esports',
      description: '게임을 추가하거나 소개문, 출시 상태, 스토어 링크를 고칩니다.',
      folder: 'src/content/games',
      extension: 'json',
      format: 'json',
      identifier_field: 'title.en',
      summary: '{{title.ko}} ({{title.en}})',
      // 목록에서 끌어서 정한 순서를 각 게임의 order에 저장한다.
      reorder: true,
      slug: {
        template: '{{title.en}}',
        editable: ['create'],
        hint: '게임 페이지 주소가 됩니다. 저장한 뒤에는 바꾸지 않습니다.',
        pattern: ['^[a-z0-9]+(-[a-z0-9]+)*$', '영어 소문자, 숫자, 하이픈만 쓸 수 있습니다.'],
      },
      media_folder: '/src/assets/art',
      public_folder: '../../assets/art',
      fields: [
        both('title', '게임 이름'),
        { ...both('titleNote', '이름 옆 안내 (선택)', { required: false }), required: false } as Field,
        both('summary', '한 줄 소개', long),
        both('description', '상세 소개', long),
        both('genre', '장르'),
        {
          name: 'status',
          label: '출시 상태',
          widget: 'select',
          options: [
            { label: '개발 중', value: 'in-development' },
            { label: '출시 예정', value: 'coming-soon' },
            { label: '출시', value: 'released' },
            { label: '서비스 종료', value: 'archived' },
          ],
          default: 'in-development',
        },
        {
          name: 'cover',
          label: '대표 이미지',
          widget: 'object',
          fields: [image, both('alt', '이미지 설명'), imageKind],
        },
        {
          name: 'features',
          label: '특징 (선택)',
          label_singular: '특징',
          widget: 'list',
          required: false,
          summary: '{{ko}}',
          fields: [
            { name: 'en', label: '영어', widget: 'string' },
            { name: 'ko', label: '한국어', widget: 'string' },
          ],
        },
        {
          name: 'platforms',
          label: '플랫폼 (선택)',
          label_singular: '플랫폼',
          widget: 'list',
          required: false,
          summary: '{{id}}',
          fields: [
            {
              name: 'id',
              label: '플랫폼',
              widget: 'select',
              options: [
                { label: 'CrazyGames', value: 'crazygames' },
                { label: 'Google Play', value: 'google-play' },
                { label: 'App Store', value: 'app-store' },
                { label: 'Steam', value: 'steam' },
              ],
            },
            {
              name: 'url',
              label: '스토어 주소',
              widget: 'string',
              pattern: ['^https://\\S+$', 'https://로 시작하는 주소를 넣어 주세요.'],
            },
            { name: 'public', label: '링크 공개', widget: 'boolean', default: true },
          ],
        },
        {
          name: 'screenshots',
          label: '추가 이미지 (선택)',
          label_singular: '이미지',
          widget: 'list',
          required: false,
          summary: '{{alt.ko}}',
          fields: [
            image,
            both('alt', '이미지 설명'),
            imageKind,
            { name: 'public', label: '이미지 공개', widget: 'boolean', default: true },
          ],
        },
        {
          name: 'trailerUrl',
          label: '트레일러 주소 (선택)',
          widget: 'string',
          required: false,
          pattern: ['^https://\\S+$', 'https://로 시작하는 주소를 넣어 주세요.'],
        },
        {
          name: 'sample',
          label: '예시 데이터',
          widget: 'boolean',
          default: false,
          hint: '켜 두면 "실제 출시작이 아닌 예시 데이터"라고 표시되고 공개 전 확인을 통과하지 못합니다.',
        },
        {
          name: 'published',
          label: '사이트에 공개',
          widget: 'boolean',
          default: false,
          hint: '끄면 목록과 상세 페이지에서 모두 사라집니다.',
        },
      ],
    },
    {
      name: 'news',
      label: '소식',
      label_singular: '소식',
      icon: 'newspaper',
      description: '공개한 글이 생기면 소식 메뉴와 홈의 최근 소식이 자동으로 나타납니다.',
      folder: 'src/content/news',
      i18n: true,
      slug: {
        template: "{{publishedAt | date('YYYY-MM-DD')}}",
        editable: ['create'],
        hint: '소식 페이지 주소가 됩니다.',
        pattern: ['^[a-z0-9]+(-[a-z0-9]+)*$', '영어 소문자, 숫자, 하이픈만 쓸 수 있습니다.'],
      },
      summary: '{{title}}',
      fields: [
        text('title', '제목'),
        paragraph('excerpt', '요약'),
        {
          name: 'publishedAt',
          label: '게시일',
          widget: 'datetime',
          type: 'date',
          format: 'YYYY-MM-DD',
          i18n: 'duplicate',
        },
        {
          name: 'game',
          label: '관련 게임 (선택)',
          widget: 'relation',
          collection: 'games',
          value_field: '{{slug}}',
          display_fields: ['title.ko'],
          required: false,
          i18n: 'duplicate',
        },
        published('두 언어에 함께 적용됩니다.'),
        body,
      ],
    },
    {
      name: 'game-docs',
      label: '게임별 문서',
      label_singular: '문서',
      icon: 'description',
      description:
        '게임마다 필요한 지원과 계정 삭제 안내입니다. 개인정보 처리방침과 이용약관은 공용을 쓰므로 예외가 있는 게임만 만듭니다.',
      folder: 'src/content/game-docs',
      i18n: true,
      slug: { template: '{{game}}-{{type}}', editable: false },
      summary: '{{game}}: {{title}}',
      fields: [
        {
          name: 'game',
          label: '게임',
          widget: 'relation',
          collection: 'games',
          value_field: '{{slug}}',
          display_fields: ['title.ko'],
          i18n: 'duplicate',
        },
        {
          name: 'type',
          label: '문서 종류',
          widget: 'select',
          i18n: 'duplicate',
          hint: '게임마다 종류별로 하나씩만 만듭니다.',
          options: [
            { label: '고객지원', value: 'support' },
            { label: '개인정보처리방침', value: 'privacy' },
            { label: '이용약관', value: 'terms' },
            { label: '계정 삭제', value: 'account-deletion' },
          ],
        },
        text('title', '제목'),
        text('description', '검색 결과에 보일 설명'),
        {
          name: 'sample',
          label: '예시 문서',
          widget: 'boolean',
          default: false,
          i18n: 'duplicate',
          hint: '실제 게임의 문서라면 끕니다.',
        },
        published('개인정보처리방침과 이용약관은 검토를 마친 뒤 공개하세요.'),
        body,
      ],
    },
    {
      name: 'legal',
      label: '방침과 약관',
      label_singular: '문서',
      icon: 'gavel',
      description:
        '모든 게임에 함께 쓰는 개인정보 처리방침과 이용약관입니다. 개정할 때는 최신 문서를 열어 복제하고, 새 시행일을 넣어 저장합니다. 이전 개정판은 사이트에서 날짜를 골라 볼 수 있습니다.',
      folder: 'src/content/legal',
      i18n: true,
      identifier_field: 'title',
      // 파일 이름이 시행일과 맞는지는 cms/guard.js가 저장할 때 확인한다.
      slug: { template: "{{type}}-{{effectiveDate | default('draft')}}", editable: false },
      summary: "{{title}} ({{effectiveDate | default('초안')}})",
      sortable_fields: {
        fields: ['effectiveDate', 'title'],
        default: { field: 'effectiveDate', direction: 'descending' },
      },
      fields: [
        {
          name: 'type',
          label: '문서 종류',
          widget: 'select',
          i18n: 'duplicate',
          options: [
            { label: '개인정보 처리방침', value: 'privacy' },
            { label: '이용약관', value: 'terms' },
          ],
        },
        {
          name: 'effectiveDate',
          label: '시행일',
          widget: 'datetime',
          type: 'date',
          format: 'YYYY-MM-DD',
          required: false,
          i18n: 'duplicate',
          hint: '저장하면 바로 공개되고, 시행일 전까지는 "시행 예정"으로 표시됩니다. 시행일이 지나면 고칠 수 없습니다. 비워 두면 초안이며, 시행일을 정한 개정판이 있으면 사이트에 나오지 않습니다.',
        },
        text('title', '제목'),
        text('description', '검색 결과에 보일 설명'),
        {
          name: 'pending',
          label: '시행 전에 정할 항목 (선택)',
          label_singular: '항목',
          widget: 'list',
          required: false,
          i18n: 'duplicate',
          hint: '사이트에는 나오지 않습니다. 모두 본문에 반영한 뒤 지웁니다.',
        },
        { ...body, editor_components: ['table'] } as Field,
      ],
    },
  ],
  singletons: [
    copy('home', '홈 문구', 'home', [
      text('title', '큰 제목'),
      text('subtitle', '소개문'),
      text('cta', '게임 버튼'),
      text('heroAlt', '대표 이미지 설명'),
      text('studioCta', '스튜디오 버튼'),
      text('newsHeading', '최근 소식 제목'),
    ]),
    copy('games', '게임 목록 문구', 'view_list', [text('heading', '제목'), text('subheading', '소개문')]),
    copy('studio', '스튜디오 문구', 'groups', [
      text('heading', '큰 제목'),
      paragraph('body', '스튜디오 소개'),
      text('makeHeading', '만드는 게임 제목'),
      paragraph('make', '만드는 게임 소개'),
      text('valuesHeading', '가치 제목'),
      {
        name: 'values',
        label: '가치',
        label_singular: '가치',
        widget: 'list',
        i18n: true,
        summary: '{{name}}',
        fields: [text('name', '이름'), paragraph('text', '설명')],
      },
    ]),
    copy('contact', '문의 문구', 'mail', [
      text('heading', '제목'),
      paragraph('body', '안내문'),
      text('pendingShort', '연락처가 없을 때 짧은 안내'),
    ]),
    copy('press', '프레스 키트 문구', 'folder_zip', [
      text('heading', '제목'),
      paragraph('body', '소개문'),
      text('logoRule', '로고 사용 안내'),
    ]),
  ],
};
