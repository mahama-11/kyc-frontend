
import { Translation } from '../types';

export const th: Translation = {
  common: {
    loading: 'กำลังโหลด...',
    success: 'สำเร็จ',
    error: 'ข้อผิดพลาด',
    save: 'บันทึก',
    cancel: 'ยกเลิก',
    submit: 'ส่ง',
    edit: 'แก้ไข',
    logout: 'ออกจากระบบ',
    dashboard: 'คอนโซล',
    api_key: 'คีย์ API',
    copy: 'คัดลอกผลลัพธ์',
    copied: 'คัดลอกแล้ว!',
    settings: 'การเชื่อมต่อ',
    admin_portal: 'พอร์ทัลผู้ดูแลระบบ',
    active: 'ใช้งานอยู่',
    revoked: 'ถูกเพิกถอน',
    suspended: 'ถูกระงับ',
    pending: 'รอการตอบรับ',
    month: 'เดือน',
    date: 'วันที่',
    status: 'สถานะ',
    actions: 'การดำเนินการ'
  },
  nav: {
    home: 'หน้าแรก',
    products: 'ผลิตภัณฑ์',
    solutions: 'โซลูชัน',
    developers: 'นักพัฒนา',
    pricing: 'ราคา',
    about: 'เกี่ยวกับเรา',
    login: 'เข้าสู่ระบบ',
    register: 'สมัครใช้งาน',
    profile: 'บัญชีผู้ใช้',
    contact: 'ติดต่อฝ่ายขาย'
  },
  auth: {
    login_title: 'ยินดีต้อนรับกลับ',
    login_subtitle: 'ลงชื่อเข้าใช้เพื่อเข้าถึงคอนโซลนักพัฒนา',
    register_title: 'สร้างบัญชี',
    register_subtitle: 'เริ่มทดลองใช้งานฟรี 1,000 API calls',
    email_placeholder: 'อีเมล',
    password_placeholder: 'รหัสผ่าน',
    name_placeholder: 'ชื่อ-นามสกุล',
    company_placeholder: 'ชื่อบริษัท',
    forgot_password: 'ลืมรหัสผ่าน?',
    dont_have_account: 'ยังไม่มีบัญชี? สมัครสมาชิก',
    already_have_account: 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ',
    social_login: 'หรือดำเนินการต่อด้วย',
    privacy_agreement: 'การดำเนินการต่อแสดงว่าคุณยอมรับข้อกำหนดและนโยบายความเป็นส่วนตัวของเรา',
    login_as_admin: 'เข้าสู่ระบบในฐานะ Admin (สาธิต)',
    login_failed: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    register_failed: 'การลงทะเบียนล้มเหลว อีเมลอาจถูกใช้งานแล้ว'
  },
  console: {
    overview: 'ภาพรวม',
    credentials: 'ข้อมูลรับรอง API',
    usage: 'การใช้งาน & ขีดจำกัด',
    logs: 'บันทึก API',
    billing: 'การเรียกเก็บเงิน',
    team: 'สมาชิกในทีม',
    settings: 'การตั้งค่าบัญชี',
    integration: 'การรวมระบบ',
    webhooks: 'เว็บฮุค',
    create_key: 'สร้างคีย์ใหม่',
    revoke: 'เพิกถอน',
    total_requests: 'คำขอทั้งหมด',
    error_rate: 'อัตราข้อผิดพลาด',
    recent_activity: 'กิจกรรมล่าสุด',
    key_name_placeholder: 'ชื่อคีย์ (เช่น Prod Server)',
    security: 'ความปลอดภัย',
    profile: 'โปรไฟล์',
    preferences: 'การตั้งค่า',
    change_password: 'เปลี่ยนรหัสผ่าน',
    mfa: 'การยืนยันตัวตนหลายปัจจัย',
    danger_zone: 'โซนอันตราย',
    delete_account: 'ลบบัญชี',
    scopes: 'ขอบเขต API',
    select_scopes: 'เลือกสิทธิ์สำหรับคีย์นี้',
    ip_whitelist: 'IP Whitelist',
    ip_placeholder: 'เช่น 192.168.1.0/24 (ไม่บังคับ)',
    active_keys: 'คีย์ที่ใช้งานอยู่',
    key_name: 'ชื่อคีย์',
    token: 'โทเค็น',
    created: 'สร้างเมื่อ',
  },
  profile: {
    title: 'โปรไฟล์',
    pro_plan: 'แผนโปร',
    no_company: 'ไม่มีบริษัท',
    key_desc: 'ใช้คีย์นี้เพื่อยืนยันตัวตนคำขอ API ของคุณ ห้ามแชร์คีย์นี้',
    no_key: 'ไม่พบคีย์ API',
    security_overview: 'ภาพรวมความปลอดภัย',
    account_protected: 'บัญชีได้รับการป้องกัน',
    mfa_enabled: 'เปิดใช้งาน MFA ผ่าน Google Auth',
    full_name: 'ชื่อ-นามสกุล',
    company: 'บริษัท',
    change_avatar: 'เปลี่ยนรูปประจำตัว',
    avatar_help: 'JPG, GIF หรือ PNG ขนาดสูงสุด 800K'
  },
  settings: {
    current_password: 'รหัสผ่านปัจจุบัน',
    new_password: 'รหัสผ่านใหม่',
    update_password: 'อัปเดตรหัสผ่าน',
    mfa_title: 'การยืนยันตัวตนสองปัจจัย',
    mfa_desc: 'เพิ่มความปลอดภัยอีกชั้นให้กับบัญชีของคุณ',
    danger_desc: 'เมื่อคุณลบบัญชี ข้อมูลจะหายไปถาวร โปรดแน่ใจก่อนดำเนินการ',
    dark_mode: 'โหมดมืด',
    dark_mode_desc: 'สลับธีมมืดสำหรับคอนโซล',
    switch_light: 'เปลี่ยนเป็นสว่าง',
    switch_dark: 'เปลี่ยนเป็นมืด',
    language: 'ภาษา',
    language_desc: 'เลือกภาษาอินเทอร์เฟซที่คุณต้องการ'
  },
  billing: {
    current_plan: 'แผนปัจจุบัน',
    upgrade: 'อัปเกรดแผน',
    payment_method: 'วิธีการชำระเงิน',
    invoices: 'ประวัติใบแจ้งหนี้',
    usage_limit: 'ขีดจำกัดการใช้งาน',
    next_invoice: 'ใบแจ้งหนี้ถัดไป',
    plan: 'แผน',
    cancel_sub: 'ยกเลิกการสมัครสมาชิก',
    update_card: 'อัปเดตบัตร',
    invoice_id: 'เลขที่ใบแจ้งหนี้',
    amount: 'จำนวนเงิน',
    download: 'ดาวน์โหลด',
    expires: 'หมดอายุ',
  },
  team: {
    invite_member: 'เชิญสมาชิก',
    role: 'บทบาท',
    status: 'สถานะ',
    actions: 'การดำเนินการ',
    invite_placeholder: 'colleague@company.com',
    remove_member: 'ลบสมาชิก'
  },
  oauth: {
    title: 'ไคลเอนต์ OAuth',
    subtitle: 'จัดการไคลเอนต์ OAuth 2.0 สำหรับการรวมระบบเซิร์ฟเวอร์ต่อเซิร์ฟเวอร์',
    create_client: 'ลงทะเบียนไคลเอนต์',
    client_name: 'ชื่อไคลเอนต์',
    client_id: 'Client ID',
    scopes: 'ขอบเขต (Scopes)',
    redirect_uri: 'Redirect URI',
    create_desc: 'ลงทะเบียนแอปพลิเคชันใหม่เพื่อรับ Client Credentials',
    secret_warning: 'Client Secret จะแสดงเพียงครั้งเดียว โปรดเก็บรักษาให้ปลอดภัย',
    description: 'รายละเอียด'
  },
  admin: {
    dashboard: 'แดชบอร์ด',
    users: 'การจัดการผู้ใช้',
    organizations: 'การจัดการองค์กร',
    plans: 'การจัดการแผน',
    system: 'สถานะระบบ',
    audit: 'บันทึกการตรวจสอบ',
    monitor: 'การตรวจสอบระบบ',
    total_users: 'ผู้ใช้ทั้งหมด',
    active_keys: 'คีย์ที่ใช้งานอยู่',
    system_health: 'สุขภาพระบบ',
    suspend: 'ระงับ',
    activate: 'เปิดใช้งาน',
    user_management: 'การจัดการผู้ใช้',
    org_management: 'การจัดการองค์กร',
    search_placeholder: 'ค้นหาผู้ใช้หรือองค์กร...',
    live_traffic: 'การจราจรสด (จำลอง)',
    system_logs: 'บันทึกระบบ',
    columns: {
      user: 'ผู้ใช้',
      role: 'บทบาท',
      org: 'องค์กร',
      status: 'สถานะ',
      plan: 'แผน',
      members: 'สมาชิก',
      usage: 'การใช้งาน',
      created: 'สร้างเมื่อ',
      timestamp: 'เวลา',
      target: 'เป้าหมาย',
      action: 'การกระทำ',
      ip: 'IP Address'
    },
    monitor_tabs: {
      overview: 'ภาพรวม',
      business: 'เมตริกธุรกิจ',
      security: 'ความปลอดภัย'
    }
  },
  hero: {
    title: 'AI E-KYC ที่เข้าใจบริบทท้องถิ่นเอเชียตะวันออกเฉียงใต้',
    subtitle: 'เสถียรภาพระดับองค์กร ความแม่นยำ 99.9% ปรับแต่งเพื่อการยืนยันตัวตนในไทยและ SEA',
    cta_primary: 'ดูตัวอย่าง',
    cta_secondary: 'ดูเอกสาร',
  },
  home_stats: {
    yield_label: 'อัตราผ่านครั้งแรก',
    cost_label: 'ลดต้นทุนการดำเนินงาน',
    docs_label: 'ประเภทเอกสาร SEA'
  },
  features: {
    title: 'ความสามารถหลัก',
    ocr_title: 'OCR อัจฉริยะ',
    ocr_desc: 'รองรับภาพคุณภาพต่ำ แสงสะท้อน และเลย์เอาต์ซับซ้อน เชี่ยวชาญภาษาท้องถิ่น',
    liveness_title: 'ตรวจจับความมีชีวิต',
    liveness_desc: 'ป้องกันการปลอมแปลงระดับธนาคาร ตรวจสอบแบบเงียบ + การเคลื่อนไหวจิ๋ว',
    face_title: 'จดจำใบหน้า',
    face_desc: 'ปรับแต่งเพื่อลักษณะใบหน้าชาวเอเชียตะวันออกเฉียงใต้ รองรับปริมาณงานสูง',
  },
  products: {
    title: 'โมดูลผลิตภัณฑ์',
    subtitle: 'ความสามารถ AI ครบวงจรผ่าน API และ SDK',
    categories: {
      ocr: 'โมดูล OCR',
      liveness: 'โมดูล Liveness',
      face: 'โมดูลจดจำใบหน้า'
    },
    items: {
      custom_template_ocr: 'OCR แบบกำหนดเอง',
      id_quality_check: 'ตรวจสอบคุณภาพบัตร',
      id_card_ocr: 'จดจำบัตรประชาชน',
      driver_license_ocr: 'OCR ใบขับขี่',
      vehicle_license_ocr: 'OCR ทะเบียนรถ',
      bank_card_ocr: 'OCR บัตรเครดิต/เดบิต',
      business_license_ocr: 'OCR ใบทะเบียนพาณิชย์',
      general_ocr: 'OCR ข้อความทั่วไป',
      th_vat_ocr: 'OCR เอกสารภาษี',
      liveness_silent: 'Liveness แบบเงียบ',
      liveness_video: 'Liveness แบบวิดีโอ',
      action_liveness: 'Action Liveness',
      rgb_liveness: 'RGB Liveness',
      face_detection: 'การตรวจจับใบหน้า',
      face_compare: 'เปรียบเทียบใบหน้า (1:1)',
      face_id_match: 'การจับคู่ใบหน้ากับบัตร',
      face_search: 'ค้นหาใบหน้า (1:N)',
    },
    buttons: {
      api_docs: 'เอกสาร API',
      live_demo: 'ทดลองใช้งาน'
    },
    demo_labels: {
      ocr: 'การวิเคราะห์เอกสาร',
      liveness: 'ป้องกันการปลอมแปลง',
      face: 'การจับคู่ข้อมูลชีวภาพ'
    }
  },
  solutions: {
    title: 'สร้างเพื่อการขยายขนาด',
    subtitle: "แก้ปัญหาการยืนยันตัวตนในภาคส่วนที่เติบโตเร็วที่สุดในเอเชียตะวันออกเฉียงใต้",
    industries: {
      banking: { title: "ธนาคารและการเงิน", desc: "ป้องกันการฉ้อโกงตัวตน ลดเวลาเปิดบัญชีเหลือ < 2 นาที", kpis: ["-78% ต้นทุนตรวจสอบ", "+52% การแปลงผล"] },
      insurance: { title: "ประกันภัยและสุขภาพ", desc: "การลงทะเบียนดิจิทัลสำหรับผู้ถือกรมธรรม์ ยืนยันผู้ป่วยทางไกล", kpis: ["100% ตามกฎระเบียบ", "ไร้รอยต่อ"] },
      government: { title: "รัฐบาลและสาธารณะ", desc: "เข้าถึงบริการประชาชนอย่างปลอดภัย รองรับปริมาณสูงสุด", kpis: ["รองรับ On-Prem", "ระดับประเทศ"] },
      commerce: { title: "อีคอมเมิร์ซ", desc: "สถาปัตยกรรมความเชื่อมั่นสำหรับตลาด ยืนยันผู้ขายและผู้ซื้อ", kpis: ["เรียลไทม์", "ป้องกันการโกง"] },
      mobility: { title: "การเดินทางและโลจิสติกส์", desc: "ยืนยันคนขับสำหรับเรียกรถ OCR ใบขับขี่ทันที", kpis: ["ความปลอดภัย", "เช็คอินเร็ว"] },
      telecom: { title: "โทรคมนาคม", desc: "การลงทะเบียนซิม (NBTC/Kominfo) หน้าร้านและเปิดใช้งานระยะไกล", kpis: ["เทคโนโลยีควบคุม", "หลากช่องทาง"] },
    },
    case_study: {
      title: 'เรื่องราวความสำเร็จ',
      subtitle: 'แพลตฟอร์ม HR ชั้นนำของไทยลดเวลาเริ่มงานได้ 90%',
      desc: "ด้วยการรวม ID OCR และการตรวจจับ Liveness แพลตฟอร์มลดการตรวจสอบเอกสารด้วยตนเองสำหรับพนักงานกว่า 50,000 คนต่อเดือน",
      cta: 'อ่านกรณีศึกษา'
    }
  },
  playground: {
    title: 'ทดลองใช้งาน',
    subtitle: 'ทดสอบ API ของเราด้วยข้อมูลจริง (ภาพ, วิดีโอ, การเปรียบเทียบ)',
    select_capability: 'เลือกความสามารถ',
    upload_text: 'วางรูปภาพที่นี่ หรือคลิกเพื่ออัปโหลด',
    analyzing: 'กำลังประมวลผล...',
    results: 'ผลการวิเคราะห์',
    json_view: 'JSON',
    raw_view: 'ดิบ',
    config_title: 'ตั้งค่า API',
    base_url: 'Base URL',
    token: 'Bearer Token',
    run_analysis: 'เริ่มวิเคราะห์',
    select_key: 'เลือกคีย์ API',
    no_keys: 'ไม่พบคีย์ที่ใช้งานได้',
    create_key_prompt: 'สร้างคีย์ในคอนโซล',
    select_region_prompt: 'เลือกภูมิภาคเพื่อเริ่มต้น',
    select_region_desc: 'Verilocale ปรับแต่งโมเดล AI ตามความสอดคล้องของกฎระเบียบและประเภทเอกสารเฉพาะของแต่ละภูมิภาค',
    select_region_instruction: 'โปรดเลือกประเทศเป้าหมายจากแถบด้านข้างเพื่อเริ่มต้นสภาพแวดล้อมการทดสอบที่ปรับแต่งเฉพาะ',
    localized_ocr: 'OCR เฉพาะท้องถิ่น',
    compliance_rules: 'กฎระเบียบข้อบังคับ',
    facial_models: 'โมเดลใบหน้า',
    select_region_sidebar_placeholder: 'โปรดเลือกภูมิภาคด้านบนเพื่อสำรวจความสามารถที่มี',
    try_examples: 'ลองใช้ตัวอย่าง',
    available: 'รายการที่มี',
    upload_zones: {
      face: {
        title: 'คลิกหรือลากรูปภาพ',
        subtitle: 'ภาพใบหน้าที่ชัดเจน'
      },
      id_card: {
        title: 'คลิกหรือลากบัตรประชาชน',
        subtitle: 'ภาพเอกสารที่ชัดเจน'
      },
      video: {
        title: 'คลิกหรือลากวิดีโอ',
        subtitle: 'รูปแบบ MP4 หรือ WebM'
      },
      document: {
        title: 'คลิกหรือลากเอกสาร',
        subtitle: 'JPG, PNG หรือ WEBP'
      }
    },
    actions: {
      remove: 'ลบไฟล์',
      use_camera: 'ใช้กล้อง',
      take_photo: 'ถ่ายภาพ',
      record_video: 'บันทึกวิดีโอ'
    },
    guidance: {
      align_face: 'จัดตำแหน่งศีรษะและไหล่'
    },
    errors: {
      file_too_large: 'ไฟล์มีขนาดใหญ่เกินไป ขนาดสูงสุดคือ 10MB',
      invalid_image: 'รูปแบบไม่ถูกต้อง อนุญาต: JPG, PNG, WEBP, BMP',
      invalid_video: 'รูปแบบไม่ถูกต้อง โปรดอัปโหลดวิดีโอ',
      demo_load_failed: 'โหลดรูปภาพตัวอย่างไม่สำเร็จ',
      record_failed: 'เริ่มการบันทึกไม่สำเร็จ'
    },
    labels: {
      video_file: 'ไฟล์วิดีโอ',
      input_image: 'รูปภาพอินพุต',
      source_face: 'ใบหน้าต้นฉบับ',
      target_face: 'ใบหน้าเป้าหมาย',
      selfie: 'เซลฟี่ / ใบหน้าจริง',
      id_document: 'เอกสารบัตรประชาชน',
      id_image: 'รูปภาพบัตรประชาชน',
      face_image: 'รูปภาพใบหน้า',
      doc_image: 'รูปภาพเอกสาร'
    },
    quota: {
      limit_reached: 'เกินขีดจำกัดโควต้า',
      upgrade_required: 'จำเป็นต้องอัปเกรด',
      exhausted_desc: 'คุณใช้โควต้าสำหรับ {feature} หมดแล้ว โปรดอัปเกรดแผนของคุณเพื่อใช้งานต่อ',
      contact_sales: 'ติดต่อฝ่ายขาย',
      exceeded: 'เกินโควต้า'
    },
    results_view: {
      smart: 'อัจฉริยะ',
      json: 'JSON',
      ready: 'พร้อมสำหรับการประมวลผล',
      ready_desc: 'อัปโหลด {type} เพื่อดูผลลัพธ์ {feature} ที่นี่',
      type_video: 'วิดีโอ',
      type_images: 'รูปภาพ',
      face_detection: 'การตรวจจับใบหน้า',
      faces_found: 'พบใบหน้า {count} ใบหน้า',
      similarity: 'ความคล้ายคลึง',
      same_person: 'บุคคลเดียวกัน',
      different_person: 'คนละบุคคล',
      detected: 'ตรวจพบ',
      missing: 'ไม่พบ',
      no_results: 'ไม่พบใบหน้าที่คล้ายคลึงกัน',
      top_matches: 'รายการที่ตรงที่สุด',
      confidence: 'ความเชื่อมั่น',
      live_person: 'บุคคลจริง',
      spoof_detected: 'ตรวจพบการปลอมแปลง',
      face_detected: 'ตรวจพบใบหน้า',
      yes: 'ใช่',
      no: 'ไม่ใช่',
      failed: 'การดำเนินการล้มเหลว',
      trace_id: 'Trace ID',
      req_id: 'Req ID',
      latency: 'ความหน่วง',
      configuring: 'กำลังกำหนดค่าสำหรับ {country}...',
      image_source_missing: 'ไม่พบแหล่งที่มาของรูปภาพ',
      face_count: 'ใบหน้าที่ #{count}'
    },
    ocr_language: 'ภาษาของเอกสาร'
  },
  chat: {
    welcome: "สวัสดีครับ ผม VeriBot มีอะไรให้ช่วยไหมครับเกี่ยวกับ Verilocale API?",
    placeholder: "พิมพ์ข้อความ...",
    history: "ประวัติการสนทนา",
    new_chat: "แชทใหม่",
    no_history: "ยังไม่มีประวัติ",
    powered_by: "ขับเคลื่อนโดย Gemini. AI อาจมีความผิดพลาด",
    error_response: "ขออภัย ระบบขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง"
  },
  footer: {
    rights: 'สงวนลิขสิทธิ์',
    partner: 'พันธมิตรซอฟต์แวร์โดย',
    desc: "วิศวกรรมความเชื่อมั่นสำหรับเศรษฐกิจดิจิทัลของเอเชียตะวันออกเฉียงใต้ OCR และการยืนยันตัวตนระดับองค์กร",
    legal_header: 'กฎหมายและการปฏิบัติตามข้อกำหนด',
    links: {
      api_ref: 'เอกสารอ้างอิง API',
      contact: 'ติดต่อเรา'
    },
    legal: {
      privacy: 'นโยบายความเป็นส่วนตัว',
      terms: 'ข้อกำหนดการใช้งาน',
      compliance: 'การปฏิบัติตามกฎระเบียบ'
    }
  },
  liveness: {
    title: 'การตรวจจับ Liveness แบบแอ็คชั่น',
    subtitle: 'ทำตามลำดับท่าทางเพื่อยืนยันความมีชีวิต',
    instructions: {
      position_face: 'จัดตำแหน่งใบหน้า',
      position_face_desc: 'วางใบหน้าให้อยู่กึ่งกลางกรอบกล้อง',
      good_lighting: 'แสงสว่างเพียงพอ',
      good_lighting_desc: 'ตรวจสอบให้แน่ใจว่าใบหน้าของคุณได้รับแสงสว่างอย่างดี',
      follow_actions: 'ทำตามคำสั่ง',
      follow_actions_desc: 'ทำแต่ละท่าทางตามที่แสดง',
      stay_in_frame: 'อยู่ในกรอบ',
      stay_in_frame_desc: 'ให้ใบหน้าของคุณมองเห็นได้ตลอดเวลา'
    },
    actions: {
      nod: 'พยักหน้า',
      shake: 'ส่ายหน้า',
      blink: 'กระพริบตา',
      mouth_open: 'อ้าปาก',
      look_left: 'หันซ้าย',
      look_right: 'หันขวา'
    },
    status: {
      starting: 'กำลังเริ่ม...',
      recording: 'กำลังบันทึก...',
      uploading: 'กำลังอัปโหลด...',
      verifying: 'กำลังตรวจสอบ...',
      success: 'การยืนยันผ่าน',
      failed: 'การยืนยันล้มเหลว',
      keep_face: 'ให้ใบหน้าอยู่ในกรอบและทำตามคำแนะนำ',
      error: 'เกิดข้อผิดพลาด',
      upload_failed: 'อัปโหลดล้มเหลว',
      session_failed: 'เริ่มเซสชันล้มเหลว',
      retry: 'คลิกเพื่อลองใหม่',
      reason_codes: 'รหัสเหตุผล'
    },
    ui: {
      start: 'เริ่มการยืนยัน',
      try_again: 'ลองอีกครั้ง',
      action_sequence: 'ลำดับการกระทำ',
      camera_error_upload: 'กล้องใช้ไม่ได้? อัปโหลดวิดีโอ',
      use_camera: 'ใช้การยืนยันด้วยกล้อง',
      camera_permission_denied: 'การเข้าถึงกล้องถูกปฏิเสธ โปรดเปิดสิทธิ์กล้องในการตั้งค่าเบราว์เซอร์ของคุณ',
      face_camera: 'โปรดหันหน้าเข้าหากล้อง'
    },
    mobile_demo: {
      button: 'เดโมมือถือ',
      title: 'ประสบการณ์บนมือถือ',
      description: 'สแกน QR code ด้วยโทรศัพท์ของคุณเพื่อทดสอบขั้นตอน {feature} บนมือถือโดยตรง',
      localhost_title: 'ตรวจพบ Localhost',
      localhost_desc: 'โทรศัพท์ของคุณไม่สามารถเชื่อมต่อกับ "localhost" ได้ โปรดเข้าถึงหน้านี้ผ่าน IP LAN ของคอมพิวเตอร์ของคุณ (เช่น 192.168.x.x) เพื่อสร้าง QR code ที่ใช้งานได้',
      network_hint: 'ตรวจสอบให้แน่ใจว่าโทรศัพท์ของคุณอยู่ในเครือข่ายเดียวกับคอมพิวเตอร์ของคุณ'
    }
  }
};
