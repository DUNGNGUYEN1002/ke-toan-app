// ===== DATA.JS — Dữ liệu mẫu (TT133/2016/TT-BTC) =====
var AppData = {
  transactions: [
    {id:'PT001',type:'receipt',date:'05/05/2026',description:'Thu tiền bán hàng khách Nguyễn Văn A',account:'1111',amount:15000000,partner:'Nguyễn Văn A'},
    {id:'PT002',type:'receipt',date:'04/05/2026',description:'Thu công nợ khách hàng',account:'1121',amount:32000000,partner:'Công ty CP XYZ'},
    {id:'PC001',type:'payment',date:'03/05/2026',description:'Thanh toán tiền điện tháng 4',account:'1111',amount:3500000,partner:'EVN'},
    {id:'PC002',type:'payment',date:'02/05/2026',description:'Chi mua văn phòng phẩm',account:'1111',amount:1200000,partner:'Văn phòng phẩm Minh Châu'},
    {id:'PT003',type:'receipt',date:'01/05/2026',description:'Thu tiền dịch vụ tư vấn',account:'1121',amount:50000000,partner:'Công ty TNHH DEF'},
    {id:'PC003',type:'payment',date:'29/04/2026',description:'Trả lương nhân viên tháng 4',account:'1121',amount:85000000,partner:'Nội bộ'},
    // Chứng từ ghi tăng CCDC (TK Nợ = 153)
    {id:'NK001',type:'payment',date:'01/01/2026',description:'Nhập kho CCDC: Máy tính văn phòng HP',account:'1121',amount:18000000,partner:'Công ty Dell',tkNo:'153',tkCo:'331'},
    {id:'NK002',type:'payment',date:'01/07/2024',description:'Nhập kho CCDC: Bàn ghế văn phòng',account:'1121',amount:6500000,partner:'Nội thất ABC',tkNo:'153',tkCo:'331'},
    {id:'NK003',type:'payment',date:'01/07/2023',description:'Nhập kho CCDC: Máy cắt vải nhỏ',account:'1121',amount:8500000,partner:'Thiết bị XYZ',tkNo:'153',tkCo:'331'},
    // Chứng từ ghi tăng CPTT (TK Nợ = 242)
    {id:'CP001',type:'payment',date:'01/01/2025',description:'Bảo hiểm xe tải 2024-2025',account:'1121',amount:18000000,partner:'Bảo Việt',tkNo:'242',tkCo:'331'},
    {id:'CP002',type:'payment',date:'01/01/2026',description:'Tiền thuê nhà kho Q1/2026',account:'1121',amount:36000000,partner:'Công ty BĐS Minh Anh',tkNo:'242',tkCo:'331'},
    {id:'CP003',type:'payment',date:'01/07/2025',description:'Phần mềm kế toán 2025-2026',account:'1121',amount:12000000,partner:'MISA JSC',tkNo:'242',tkCo:'331'},
  ],
  invoices: [
    {id:'HD001',date:'05/05/2026',customer:'Công ty CP XYZ',tax:'0300100001',amount:45000000,vat:4500000,total:49500000,status:'Chưa thanh toán'},
    {id:'HD002',date:'03/05/2026',customer:'Nguyễn Văn Bình',tax:'',amount:12000000,vat:1200000,total:13200000,status:'Đã thanh toán'},
    {id:'HD003',date:'01/05/2026',customer:'Công ty TNHH DEF',tax:'0300200002',amount:88000000,vat:8800000,total:96800000,status:'Đã thanh toán'},
    {id:'HD004',date:'28/04/2026',customer:'Trần Thị Thu',tax:'',amount:5500000,vat:550000,total:6050000,status:'Quá hạn'},
  ],

  // ============================================================
  // HỆ THỐNG TÀI KHOẢN ĐẦY ĐỦ THEO THÔNG TƯ 133/2016/TT-BTC
  // (áp dụng cho doanh nghiệp nhỏ và vừa)
  // ============================================================
  accounts: [
    // ===== LOẠI 1: TÀI SẢN NGẮN HẠN =====
    {code:'111', name:'Tiền mặt',                                  type:'asset', parent:null,  balance:0},
    {code:'1111',name:'Tiền Việt Nam',                             type:'asset', parent:'111', balance:125000000},
    {code:'1112',name:'Ngoại tệ',                                  type:'asset', parent:'111', balance:0},

    {code:'112', name:'Tiền gửi ngân hàng',                        type:'asset', parent:null,  balance:0},
    {code:'1121',name:'Tiền Việt Nam',                             type:'asset', parent:'112', balance:850000000},
    {code:'1122',name:'Ngoại tệ',                                  type:'asset', parent:'112', balance:0},

    {code:'121', name:'Chứng khoán kinh doanh',                    type:'asset', parent:null,  balance:0},

    {code:'128', name:'Đầu tư nắm giữ đến ngày đáo hạn',           type:'asset', parent:null,  balance:0},
    {code:'1281',name:'Tiền gửi có kỳ hạn',                        type:'asset', parent:'128', balance:0},
    {code:'1288',name:'Các khoản đầu tư khác nắm giữ đến ngày đáo hạn',type:'asset',parent:'128',balance:0},

    {code:'131', name:'Phải thu của khách hàng',                   type:'asset', parent:null,  balance:320000000},

    {code:'133', name:'Thuế GTGT được khấu trừ',                   type:'asset', parent:null,  balance:0},
    {code:'1331',name:'Thuế GTGT được khấu trừ của hàng hóa, dịch vụ',type:'asset',parent:'133',balance:35000000},
    {code:'1332',name:'Thuế GTGT được khấu trừ của TSCĐ',          type:'asset', parent:'133', balance:0},

    {code:'136', name:'Phải thu nội bộ',                           type:'asset', parent:null,  balance:0},
    {code:'1361',name:'Vốn kinh doanh ở đơn vị trực thuộc',        type:'asset', parent:'136', balance:0},
    {code:'1368',name:'Phải thu nội bộ khác',                      type:'asset', parent:'136', balance:0},

    {code:'138', name:'Phải thu khác',                             type:'asset', parent:null,  balance:0},
    {code:'1381',name:'Tài sản thiếu chờ xử lý',                   type:'asset', parent:'138', balance:0},
    {code:'1386',name:'Cầm cố, thế chấp, ký quỹ, ký cược',         type:'asset', parent:'138', balance:0},
    {code:'1388',name:'Phải thu khác',                             type:'asset', parent:'138', balance:0},

    {code:'141', name:'Tạm ứng',                                   type:'asset', parent:null,  balance:15000000},

    {code:'151', name:'Hàng mua đang đi đường',                    type:'asset', parent:null,  balance:0},
    {code:'152', name:'Nguyên liệu, vật liệu',                     type:'asset', parent:null,  balance:0},
    {code:'153', name:'Công cụ, dụng cụ',                          type:'asset', parent:null,  balance:28000000},
    {code:'154', name:'Chi phí sản xuất, kinh doanh dở dang',      type:'asset', parent:null,  balance:0},
    {code:'155', name:'Thành phẩm',                                type:'asset', parent:null,  balance:0},
    {code:'156', name:'Hàng hóa',                                  type:'asset', parent:null,  balance:420000000},
    {code:'157', name:'Hàng gửi đi bán',                           type:'asset', parent:null,  balance:0},

    // ===== LOẠI 2: TÀI SẢN DÀI HẠN =====
    {code:'211', name:'Tài sản cố định',                           type:'asset', parent:null,  balance:0},
    {code:'2111',name:'TSCĐ hữu hình',                             type:'asset', parent:'211', balance:1200000000},
    {code:'2112',name:'TSCĐ thuê tài chính',                       type:'asset', parent:'211', balance:0},
    {code:'2113',name:'TSCĐ vô hình',                              type:'asset', parent:'211', balance:0},

    {code:'214', name:'Hao mòn TSCĐ',                              type:'asset', parent:null,  balance:0},
    {code:'2141',name:'Hao mòn TSCĐ hữu hình',                     type:'asset', parent:'214', balance:-320000000},
    {code:'2142',name:'Hao mòn TSCĐ thuê tài chính',               type:'asset', parent:'214', balance:0},
    {code:'2143',name:'Hao mòn TSCĐ vô hình',                      type:'asset', parent:'214', balance:0},
    {code:'2147',name:'Hao mòn BĐS đầu tư',                        type:'asset', parent:'214', balance:0},

    {code:'217', name:'Bất động sản đầu tư',                       type:'asset', parent:null,  balance:0},
    {code:'228', name:'Đầu tư góp vốn vào đơn vị khác',            type:'asset', parent:null,  balance:0},
    {code:'229', name:'Dự phòng tổn thất tài sản',                 type:'asset', parent:null,  balance:0},
    {code:'241', name:'Xây dựng cơ bản dở dang',                   type:'asset', parent:null,  balance:0},
    {code:'242', name:'Chi phí trả trước',                         type:'asset', parent:null,  balance:0},

    // ===== LOẠI 3: NỢ PHẢI TRẢ =====
    {code:'331', name:'Phải trả cho người bán',                    type:'liability', parent:null, balance:185000000},

    {code:'333', name:'Thuế và các khoản phải nộp Nhà nước',       type:'liability', parent:null, balance:0},
    {code:'3331',name:'Thuế GTGT phải nộp',                        type:'liability', parent:'333',balance:0},
    {code:'33311',name:'Thuế GTGT đầu ra',                         type:'liability', parent:'3331',balance:25000000},
    {code:'33312',name:'Thuế GTGT hàng nhập khẩu',                 type:'liability', parent:'3331',balance:0},
    {code:'3332',name:'Thuế tiêu thụ đặc biệt',                    type:'liability', parent:'333',balance:0},
    {code:'3333',name:'Thuế xuất, nhập khẩu',                      type:'liability', parent:'333',balance:0},
    {code:'3334',name:'Thuế thu nhập doanh nghiệp',                type:'liability', parent:'333',balance:15000000},
    {code:'3335',name:'Thuế thu nhập cá nhân',                     type:'liability', parent:'333',balance:5000000},
    {code:'3336',name:'Thuế tài nguyên',                           type:'liability', parent:'333',balance:0},
    {code:'3337',name:'Thuế nhà đất, tiền thuê đất',               type:'liability', parent:'333',balance:0},
    {code:'3338',name:'Thuế bảo vệ môi trường và các loại thuế khác',type:'liability',parent:'333',balance:0},
    {code:'3339',name:'Phí, lệ phí và các khoản phải nộp khác',    type:'liability', parent:'333',balance:0},

    {code:'334', name:'Phải trả người lao động',                   type:'liability', parent:null, balance:85000000},
    {code:'335', name:'Chi phí phải trả',                          type:'liability', parent:null, balance:0},
    {code:'336', name:'Phải trả nội bộ',                           type:'liability', parent:null, balance:0},

    {code:'338', name:'Phải trả, phải nộp khác',                   type:'liability', parent:null, balance:0},
    {code:'3382',name:'Kinh phí công đoàn',                        type:'liability', parent:'338',balance:0},
    {code:'3383',name:'Bảo hiểm xã hội',                           type:'liability', parent:'338',balance:0},
    {code:'3384',name:'Bảo hiểm y tế',                             type:'liability', parent:'338',balance:0},
    {code:'3385',name:'Bảo hiểm thất nghiệp',                      type:'liability', parent:'338',balance:0},
    {code:'3388',name:'Phải trả, phải nộp khác',                   type:'liability', parent:'338',balance:0},

    {code:'341', name:'Vay và nợ thuê tài chính',                  type:'liability', parent:null, balance:500000000},
    {code:'3411',name:'Các khoản đi vay',                          type:'liability', parent:'341',balance:0},
    {code:'3412',name:'Nợ thuê tài chính',                         type:'liability', parent:'341',balance:0},

    {code:'352', name:'Dự phòng phải trả',                         type:'liability', parent:null, balance:0},
    {code:'353', name:'Quỹ khen thưởng phúc lợi',                  type:'liability', parent:null, balance:0},
    {code:'356', name:'Quỹ phát triển khoa học và công nghệ',      type:'liability', parent:null, balance:0},

    // ===== LOẠI 4: VỐN CHỦ SỞ HỮU =====
    {code:'411', name:'Vốn đầu tư của chủ sở hữu',                 type:'equity', parent:null, balance:0},
    {code:'4111',name:'Vốn góp của chủ sở hữu',                    type:'equity', parent:'411',balance:2000000000},
    {code:'4112',name:'Thặng dư vốn cổ phần',                      type:'equity', parent:'411',balance:0},
    {code:'4118',name:'Vốn khác',                                  type:'equity', parent:'411',balance:0},

    {code:'413', name:'Chênh lệch tỷ giá hối đoái',                type:'equity', parent:null, balance:0},
    {code:'418', name:'Các quỹ thuộc vốn chủ sở hữu',              type:'equity', parent:null, balance:0},
    {code:'419', name:'Cổ phiếu quỹ',                              type:'equity', parent:null, balance:0},

    {code:'421', name:'Lợi nhuận sau thuế chưa phân phối',         type:'equity', parent:null, balance:0},
    {code:'4211',name:'Lợi nhuận sau thuế chưa phân phối năm trước',type:'equity',parent:'421',balance:234000000},
    {code:'4212',name:'Lợi nhuận sau thuế chưa phân phối năm nay', type:'equity', parent:'421',balance:0},

    // ===== LOẠI 5: DOANH THU =====
    {code:'511', name:'Doanh thu bán hàng và cung cấp dịch vụ',    type:'revenue', parent:null, balance:0},
    {code:'5111',name:'Doanh thu bán hàng hóa',                    type:'revenue', parent:'511',balance:1850000000},
    {code:'5112',name:'Doanh thu bán thành phẩm',                  type:'revenue', parent:'511',balance:0},
    {code:'5113',name:'Doanh thu cung cấp dịch vụ',                type:'revenue', parent:'511',balance:0},
    {code:'5118',name:'Doanh thu khác',                            type:'revenue', parent:'511',balance:0},

    {code:'515', name:'Doanh thu hoạt động tài chính',             type:'revenue', parent:null, balance:12000000},

    // ===== LOẠI 6: CHI PHÍ SXKD (TT133 không có 521, 622, 627, 641) =====
    {code:'611', name:'Mua hàng',                                  type:'expense', parent:null, balance:0},
    {code:'631', name:'Giá thành sản xuất',                        type:'expense', parent:null, balance:0},
    {code:'632', name:'Giá vốn hàng bán',                          type:'expense', parent:null, balance:1120000000},
    {code:'635', name:'Chi phí tài chính',                         type:'expense', parent:null, balance:38000000},
    {code:'641', name:'Chi phí bán hàng',                          type:'expense', parent:null, balance:185000000},
    {code:'6411',name:'Chi phí nhân viên bán hàng',                type:'expense', parent:'641', balance:0},
    {code:'6412',name:'Chi phí vật liệu bao bì',                   type:'expense', parent:'641', balance:0},
    {code:'6413',name:'Chi phí dụng cụ đồ dùng',                   type:'expense', parent:'641', balance:0},
    {code:'6414',name:'Chi phí khấu hao TSCĐ',                     type:'expense', parent:'641', balance:0},
    {code:'6415',name:'Chi phí bảo hành',                          type:'expense', parent:'641', balance:0},
    {code:'6417',name:'Chi phí dịch vụ mua ngoài',                 type:'expense', parent:'641', balance:0},
    {code:'6418',name:'Chi phí bằng tiền khác (bán hàng)',          type:'expense', parent:'641', balance:0},
    {code:'627', name:'Chi phí sản xuất chung',                    type:'expense', parent:null, balance:0},
    {code:'6271',name:'Chi phí nhân viên phân xưởng',              type:'expense', parent:'627', balance:0},
    {code:'6272',name:'Chi phí vật liệu',                          type:'expense', parent:'627', balance:0},
    {code:'6273',name:'Chi phí dụng cụ sản xuất',                  type:'expense', parent:'627', balance:0},
    {code:'6274',name:'Chi phí khấu hao TSCĐ (SX)',                type:'expense', parent:'627', balance:0},
    {code:'6277',name:'Chi phí dịch vụ mua ngoài (SX)',            type:'expense', parent:'627', balance:0},
    {code:'6278',name:'Chi phí bằng tiền khác (SX)',                type:'expense', parent:'627', balance:0},
    {code:'642', name:'Chi phí quản lý doanh nghiệp',              type:'expense', parent:null, balance:0},
    {code:'6421',name:'Chi phí nhân viên quản lý',                 type:'expense', parent:'642', balance:210000000},
    {code:'6422',name:'Chi phí vật liệu quản lý',                  type:'expense', parent:'642', balance:0},
    {code:'6423',name:'Chi phí đồ dùng văn phòng',                 type:'expense', parent:'642', balance:0},
    {code:'6424',name:'Chi phí khấu hao TSCĐ (QL)',                type:'expense', parent:'642', balance:0},
    {code:'6425',name:'Thuế, phí và lệ phí',                       type:'expense', parent:'642', balance:0},
    {code:'6426',name:'Chi phí dự phòng',                          type:'expense', parent:'642', balance:0},
    {code:'6427',name:'Chi phí dịch vụ mua ngoài (QL)',            type:'expense', parent:'642', balance:0},
    {code:'6428',name:'Chi phí bằng tiền khác (QL)',                type:'expense', parent:'642', balance:0},

    // ===== LOẠI 7-8 =====
    {code:'711', name:'Thu nhập khác',                             type:'revenue', parent:null, balance:0},
    {code:'811', name:'Chi phí khác',                              type:'expense', parent:null, balance:0},
    {code:'821', name:'Chi phí thuế thu nhập doanh nghiệp',        type:'expense', parent:null, balance:0},

    // ===== LOẠI 9: XÁC ĐỊNH KQKD =====
    {code:'911', name:'Xác định kết quả kinh doanh',               type:'other', parent:null, balance:0},
  ],

  // ============================================================
  // ĐỐI TÁC HỢP NHẤT - mỗi bản ghi có thể vừa là KH (isCustomer)
  // vừa là NCC (isSupplier) phục vụ clear công nợ ròng
  // ============================================================
  partners: [
    {id:'KL573', code:'KL573', type:'organization',
      taxCode:'0300100001', businessRegNo:'',
      name:'Công ty CP XYZ',
      phone:'028 3838 1234', website:'',
      address:'12 Nguyễn Huệ, Q1, TP.HCM',
      group:'KH thân thiết', saleStaff:'',
      isInternal:false, isCustomer:true, isSupplier:false,
      contactTitle:'Anh', contactName:'Trần Văn B', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:30, creditLimit:0,
      shipAddress:'', note:'',
      receivable:49500000, payable:0
    },
    {id:'KL574', code:'KL574', type:'organization',
      taxCode:'0300200002', businessRegNo:'',
      name:'Công ty TNHH DEF',
      phone:'028 3939 5678', website:'',
      address:'45 Lê Lợi, Q1, TP.HCM',
      group:'', saleStaff:'',
      isInternal:false, isCustomer:true, isSupplier:false,
      contactTitle:'Chị', contactName:'Lê Thị C', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:30, creditLimit:0,
      shipAddress:'', note:'',
      receivable:0, payable:0
    },
    {id:'KL575', code:'KL575', type:'individual',
      taxCode:'', businessRegNo:'',
      name:'Nguyễn Văn Bình',
      phone:'0912 345 678', website:'',
      address:'123 Cách Mạng Tháng 8, Q3',
      group:'KH lẻ', saleStaff:'',
      isInternal:false, isCustomer:true, isSupplier:false,
      contactTitle:'', contactName:'', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:0, creditLimit:0,
      shipAddress:'', note:'',
      receivable:0, payable:0
    },
    {id:'KL576', code:'KL576', type:'individual',
      taxCode:'', businessRegNo:'',
      name:'Trần Thị Thu',
      phone:'0987 654 321', website:'',
      address:'78 Điện Biên Phủ, Q10',
      group:'', saleStaff:'',
      isInternal:false, isCustomer:true, isSupplier:false,
      contactTitle:'', contactName:'', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:0, creditLimit:0,
      shipAddress:'', note:'',
      receivable:6050000, payable:0
    },
    {id:'NCC001', code:'NCC001', type:'organization',
      taxCode:'0301683166', businessRegNo:'',
      name:'CÔNG TY TNHH MỘT THÀNH VIÊN THƯƠNG MẠI THẢM MINH QUANG',
      phone:'028 3812 3456', website:'',
      address:'466-470 Lý Thái Tổ, P.10, Q.10, TP.HCM',
      group:'NCC chính', saleStaff:'',
      isInternal:false, isCustomer:false, isSupplier:true,
      contactTitle:'Anh', contactName:'Nguyễn Minh', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:30, creditLimit:0,
      shipAddress:'', note:'',
      receivable:0, payable:111642948
    },
    {id:'NCC002', code:'NCC002', type:'organization',
      taxCode:'0300100006', businessRegNo:'',
      name:'CÔNG TY TNHH SẢN XUẤT VẢI PHƯỚC THÀNH',
      phone:'028 3895 7890', website:'',
      address:'12 Nguyễn Văn Bảo, Gò Vấp, TP.HCM',
      group:'', saleStaff:'',
      isInternal:false, isCustomer:false, isSupplier:true,
      contactTitle:'Anh', contactName:'Phước', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:30, creditLimit:0,
      shipAddress:'', note:'',
      receivable:0, payable:55000000
    },
    {id:'NCC003', code:'NCC003', type:'organization',
      taxCode:'0310123456', businessRegNo:'',
      name:'Công ty TNHH Văn phòng phẩm Minh Châu',
      phone:'028 3777 8888', website:'',
      address:'56 Hoàng Diệu, Q4, TP.HCM',
      group:'', saleStaff:'',
      isInternal:false, isCustomer:false, isSupplier:true,
      contactTitle:'Chị', contactName:'Châu', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:30, creditLimit:0,
      shipAddress:'', note:'',
      receivable:0, payable:0
    },
    // Đối tác vừa là KH vừa là NCC - phục vụ clear công nợ
    {id:'KL577', code:'KL577', type:'organization',
      taxCode:'0506070809', businessRegNo:'',
      name:'Công ty CP Thiết bị Văn phòng Hà Nội',
      phone:'024.7654.3210', website:'',
      address:'88 Trần Duy Hưng, Cầu Giấy, Hà Nội',
      group:'', saleStaff:'',
      isInternal:false, isCustomer:true, isSupplier:true,
      contactTitle:'Chị', contactName:'Phạm Thị E', contactEmail:'', contactPhone:'',
      invoiceName:'', invoiceEmail:'', invoicePhone:'',
      legalRep:'Phạm Thị Dung',
      bankAcc:'', bankName:'', bankBranch:'',
      payTerm:30, creditLimit:0,
      shipAddress:'',
      note:'Đối tác mua bán 2 chiều - clear công nợ định kỳ',
      receivable:80000000, payable:130000000
    },
  ],

  monthlyData: {
    labels:['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'],
    revenue:[320,285,410,380,450,520,480,390,430,510,560,620].map(x=>x*1000000),
    expense:[210,195,280,260,310,350,320,270,295,340,380,420].map(x=>x*1000000),
  },
  costBreakdown:{
    labels:['Giá vốn','Chi phí BH','Chi phí QL','Chi phí TC','Khác'],
    values:[1120,185,210,38,47],
  },

  // ============================================================
  // BÁN HÀNG: Đơn đặt hàng & Chứng từ bán hàng (như MISA)
  // ============================================================
  // Đơn đặt hàng (Sales Order - PO)
  salesOrders: [
    {
      id:'PO00001', date:'02/05/2026',
      customerCode:'KL573', customerName:'Công ty CP XYZ',
      taxCode:'0300100001',
      address:'12 Nguyễn Huệ, Q1, TP.HCM',
      saleStaff:'',
      payTerm:30,
      deliveryDate:'10/05/2026',
      status:'cua-thuc-hien',  // chua-thuc-hien | cho-giao | da-giao | huy
      currency:'VND',
      note:'Đơn hàng tháng 5',
      items:[
        {ma:'TP001', ten:'Thảm nylon 5mm', dvt:'m2',
         soLuong:50, donGia:450000, thanhTien:22500000,
         thueSuat:10, tienThue:2250000}
      ],
      voucherId:null  // ID chứng từ bán hàng nếu đã lập
    }
  ],

  // Chứng từ bán hàng (Sales Voucher - NTTK)
  salesVouchers: [
    // mẫu trống - tạo từ form
  ],

  // Khoản mục chi phí (theo TT133 - có thể bổ sung tùy doanh nghiệp)
  khoanMucCP: [
    {ma:'CCDC',   ten:'Chi phí CCDC phân bổ'},
    {ma:'CPTT',   ten:'Chi phí trả trước phân bổ'},
    {ma:'KH.TSCD',ten:'Chi phí khấu hao TSCĐ'},
    {ma:'MTC.KH', ten:'Chi phí khấu hao máy thi công'},
    {ma:'MTC.MN', ten:'Chi phí dịch vụ mua ngoài'},
    {ma:'MTC.NC', ten:'Chi phí nhân công'},
    {ma:'MTC.VL', ten:'Chi phí vật liệu'},
    {ma:'NCTT',   ten:'Chi phí nhân công trực tiếp'},
    {ma:'NVL.TT', ten:'Chi phí nguyên vật liệu trực tiếp'},
    {ma:'PXSX',   ten:'Chi phí sản xuất chung phân xưởng'},
    {ma:'BH.MKT', ten:'Chi phí marketing bán hàng'},
    {ma:'BH.VC',  ten:'Chi phí vận chuyển bán hàng'},
    {ma:'BH.BH',  ten:'Chi phí bảo hành sản phẩm'},
    {ma:'QL.VPP', ten:'Chi phí văn phòng phẩm'},
    {ma:'QL.DT',  ten:'Chi phí điện thoại, internet'},
    {ma:'QL.DL',  ten:'Chi phí đi lại, công tác'},
    {ma:'QL.HN',  ten:'Chi phí hội nghị, tiếp khách'},
    {ma:'QL.BHTX',ten:'Chi phí bảo hiểm tài sản'},
    {ma:'QL.TV',  ten:'Chi phí tư vấn, kiểm toán'},
    {ma:'QL.THUE',ten:'Chi phí thuế, phí, lệ phí'},
    {ma:'TC.LS',  ten:'Chi phí lãi vay'},
    {ma:'TC.TG',  ten:'Chi phí chênh lệch tỷ giá'},
    {ma:'KHAC',   ten:'Chi phí khác'},
  ],
};

// ============================================================
// PHÂN HỆ TIỀN MẶT & TIỀN GỬI - Dữ liệu mẫu
// ============================================================

// Danh sách các quỹ tiền mặt
AppData.cashFunds = [
  {ma:'QM01', ten:'Quỹ tiền mặt VNĐ',     tkQuy:'1111', loaiTien:'VND', soDuDK:125000000, thuQuy:'Nguyễn Thị Lan'},
  {ma:'QM02', ten:'Quỹ tiền mặt USD',     tkQuy:'1112', loaiTien:'USD', soDuDK:0,         thuQuy:'Nguyễn Thị Lan'},
];

// Danh sách tài khoản ngân hàng
AppData.bankAccounts = [
  {ma:'NH01', soTK:'1900-1234-5678', tenTK:'CT TNHH ABC', nganHang:'Vietcombank',  chiNhanh:'CN Hà Nội',  tkKT:'1121', loaiTien:'VND', soDuDK:550000000},
  {ma:'NH02', soTK:'0011-002-345678',tenTK:'CT TNHH ABC', nganHang:'BIDV',         chiNhanh:'CN Cầu Giấy',tkKT:'1121', loaiTien:'VND', soDuDK:300000000},
  {ma:'NH03', soTK:'9988-7766-5544', tenTK:'CT TNHH ABC', nganHang:'Techcombank',  chiNhanh:'CN Ba Đình', tkKT:'1122', loaiTien:'USD', soDuDK:0},
];

// ============================================================
// DANH MỤC NHÂN VIÊN
// ============================================================
AppData.nhanVien = [
  {ma:'NV001', ten:'Trần Văn Bình',   chucVu:'Nhân viên kinh doanh', phongBan:'Kinh doanh',  email:'binh.tv@abc.vn'},
  {ma:'NV002', ten:'Nguyễn Thị Lan',  chucVu:'Thủ quỹ',              phongBan:'Kế toán',     email:'lan.nt@abc.vn'},
  {ma:'NV003', ten:'Lê Hoàng Nam',    chucVu:'Trưởng phòng mua hàng', phongBan:'Mua hàng',    email:'nam.lh@abc.vn'},
  {ma:'NV004', ten:'Phạm Thị Hoa',    chucVu:'Kế toán tổng hợp',     phongBan:'Kế toán',     email:'hoa.pt@abc.vn'},
  {ma:'NV005', ten:'Vũ Minh Đức',     chucVu:'Giám đốc',             phongBan:'Ban GĐ',      email:'duc.vm@abc.vn'},
];

// ============================================================
// DANH MỤC CÔNG TRÌNH (Vụ việc)
// Theo dõi chi phí - doanh thu theo từng dự án/công trình
// ============================================================
AppData.congTrinh = [
  {ma:'CT001', ten:'Công trình Toà nhà Sunrise Hà Nội',      chuDauTu:'CT XYZ',     ngayBD:'01/01/2026', ngayKT:'31/12/2026', tinhTrang:'Đang thực hiện'},
  {ma:'CT002', ten:'Dự án Khu đô thị Phú Mỹ Hưng GĐ2',       chuDauTu:'PMH Corp',   ngayBD:'15/02/2026', ngayKT:'30/06/2027', tinhTrang:'Đang thực hiện'},
  {ma:'CT003', ten:'Hợp đồng cung cấp thảm Lotte Mall',      chuDauTu:'Lotte VN',   ngayBD:'01/03/2026', ngayKT:'15/05/2026', tinhTrang:'Đang thực hiện'},
  {ma:'CT004', ten:'Sửa chữa văn phòng nội bộ Q1.2026',      chuDauTu:'Nội bộ',     ngayBD:'10/01/2026', ngayKT:'25/01/2026', tinhTrang:'Hoàn thành'},
];

// ============================================================
// DANH MỤC KHẾ ƯỚC ĐI VAY
// Mỗi hợp đồng vay là 1 khế ước, theo dõi gốc - lãi - đã trả
// ============================================================
AppData.kheUocVay = [
  {
    ma:'KU001', soHopDong:'HDTD-2026/001',
    ngayKy:'10/01/2026', ngayDaoHan:'10/01/2027',
    nganHang:'Vietcombank CN Hà Nội',
    tkVay:'341',  // TK kế toán
    soTienVay:1000000000, soDaTra:0,
    laiSuat:8.5, kyHanThang:12,
    mucDich:'Vay vốn lưu động bổ sung kinh doanh',
    taiSanDB:'Bất động sản 88 Trần Duy Hưng',
    tinhTrang:'Đang vay'
  },
  {
    ma:'KU002', soHopDong:'HDTD-2025/045',
    ngayKy:'15/06/2025', ngayDaoHan:'15/06/2026',
    nganHang:'BIDV CN Cầu Giấy',
    tkVay:'341',
    soTienVay:500000000, soDaTra:200000000,
    laiSuat:7.8, kyHanThang:12,
    mucDich:'Vay đầu tư máy móc thiết bị',
    taiSanDB:'Máy thi công',
    tinhTrang:'Đang vay'
  },
  {
    ma:'KU003', soHopDong:'HDTD-2026/012',
    ngayKy:'01/03/2026', ngayDaoHan:'01/09/2026',
    nganHang:'Techcombank CN Ba Đình',
    tkVay:'3411',
    soTienVay:300000000, soDaTra:50000000,
    laiSuat:9.0, kyHanThang:6,
    mucDich:'Vay ngắn hạn thanh toán nhà cung cấp',
    taiSanDB:'Tín chấp',
    tinhTrang:'Đang vay'
  },
];

// Phiếu thu / chi tiền mặt (chi tiết hơn transactions cũ)
// nghiepVu: 13 loại thu + 13 loại chi (xem cash.js NGHIEP_VU_LIST)
// chiTiet: array các dòng định khoản con (cho phép 1 phiếu nhiều dòng)
AppData.cashVouchers = [
  {
    id:'PT00001', loai:'thu', ngayCT:'05/05/2026', ngayHT:'05/05/2026',
    quy:'QM01', nghiepVu:'thu-theo-hd', doiTuong:'KH001', tenDoiTuong:'Công ty CP XYZ',
    nguoiNop:'Anh Nam', diaChi:'12 Lê Lợi, Q1, TPHCM', lyDo:'Thu tiền theo hóa đơn',
    chiTiet:[{tkNo:'1111', tkCo:'131', dienGiai:'Thu công nợ HĐ HD001', soTien:49500000, doiTuong:'KH001', hoaDon:'HD001'}],
    tongTien:49500000, kemTheo:'1 hóa đơn', daGhiSo:true, nguoiLap:'admin'
  },
  {
    id:'PT00002', loai:'thu', ngayCT:'04/05/2026', ngayHT:'04/05/2026',
    quy:'QM01', nghiepVu:'rut-tg-ve-quy', doiTuong:'NH01', tenDoiTuong:'Vietcombank',
    nguoiNop:'Kế toán', diaChi:'', lyDo:'Rút TGNH về nhập quỹ',
    chiTiet:[{tkNo:'1111', tkCo:'1121', dienGiai:'Rút TGNH Vietcombank về quỹ', soTien:50000000}],
    tongTien:50000000, kemTheo:'', daGhiSo:true, nguoiLap:'admin'
  },
  {
    id:'PC00001', loai:'chi', ngayCT:'03/05/2026', ngayHT:'03/05/2026',
    quy:'QM01', nghiepVu:'chi-tra-ncc-hd', doiTuong:'NCC001', tenDoiTuong:'Công ty TNHH Vải Phương Nam',
    nguoiNhan:'Chị Hoa', diaChi:'45 Trần Phú, Hà Nội', lyDo:'Trả tiền NCC theo hóa đơn',
    chiTiet:[{tkNo:'331', tkCo:'1111', dienGiai:'Trả công nợ HĐ MH001', soTien:35000000, doiTuong:'NCC001', hoaDon:'MH001'}],
    tongTien:35000000, kemTheo:'1 hóa đơn', daGhiSo:true, nguoiLap:'admin'
  },
  {
    id:'PC00002', loai:'chi', ngayCT:'02/05/2026', ngayHT:'02/05/2026',
    quy:'QM01', nghiepVu:'chi-mua-vpp', doiTuong:'NCC002', tenDoiTuong:'VPP Minh Châu',
    nguoiNhan:'NV mua hàng', diaChi:'', lyDo:'Mua văn phòng phẩm',
    chiTiet:[
      {tkNo:'6422', tkCo:'1111', dienGiai:'Văn phòng phẩm', soTien:1090909},
      {tkNo:'1331', tkCo:'1111', dienGiai:'Thuế GTGT 10%',   soTien:109091}
    ],
    tongTien:1200000, kemTheo:'1 HĐ GTGT', daGhiSo:true, nguoiLap:'admin'
  },
  {
    id:'PC00003', loai:'chi', ngayCT:'01/05/2026', ngayHT:'01/05/2026',
    quy:'QM01', nghiepVu:'tam-ung-nv', doiTuong:'NV001', tenDoiTuong:'Trần Văn Bình',
    nguoiNhan:'Trần Văn Bình', diaChi:'', lyDo:'Tạm ứng công tác phí Đà Nẵng',
    chiTiet:[{tkNo:'141', tkCo:'1111', dienGiai:'Tạm ứng công tác', soTien:5000000}],
    tongTien:5000000, kemTheo:'Giấy đề nghị tạm ứng', daGhiSo:true, nguoiLap:'admin'
  },
];

// Phiếu thu / chi qua ngân hàng (UNT, UNC, GBN, GBC)
AppData.bankVouchers = [
  {
    id:'UNC00001', loai:'chi', ngayCT:'05/05/2026', ngayHT:'05/05/2026',
    tkNH:'NH01', soTKNguoiNhan:'1234-567-890', tenNguoiNhan:'CT TNHH Vải Phương Nam', nganHangNhan:'BIDV',
    nghiepVu:'chi-tra-ncc-hd', doiTuong:'NCC001', tenDoiTuong:'Công ty TNHH Vải Phương Nam',
    lyDo:'Thanh toán hóa đơn MH002 tháng 4/2026',
    chiTiet:[{tkNo:'331', tkCo:'1121', dienGiai:'Trả công nợ HĐ MH002', soTien:88000000, doiTuong:'NCC001', hoaDon:'MH002'}],
    tongTien:88000000, soUNC:'UNC2026/0501', daGhiSo:true, daDoiChieu:true, nguoiLap:'admin'
  },
  {
    id:'GBC00001', loai:'thu', ngayCT:'04/05/2026', ngayHT:'04/05/2026',
    tkNH:'NH01', soTKNguoiNop:'4321-098-765', tenNguoiNop:'Công ty CP XYZ', nganHangNop:'Techcombank',
    nghiepVu:'thu-theo-hd', doiTuong:'KH001', tenDoiTuong:'Công ty CP XYZ',
    lyDo:'Khách thanh toán hóa đơn HD003',
    chiTiet:[{tkNo:'1121', tkCo:'131', dienGiai:'Thu công nợ HĐ HD003', soTien:96800000, doiTuong:'KH001', hoaDon:'HD003'}],
    tongTien:96800000, soGBC:'GBC2026/0401', daGhiSo:true, daDoiChieu:true, nguoiLap:'admin'
  },
  {
    id:'UNC00002', loai:'chi', ngayCT:'03/05/2026', ngayHT:'03/05/2026',
    tkNH:'NH01', soTKNguoiNhan:'333-444-555', tenNguoiNhan:'Cục Thuế TP Hà Nội', nganHangNhan:'Kho bạc NN',
    nghiepVu:'chi-nop-thue', doiTuong:'KB001', tenDoiTuong:'Kho bạc Nhà nước',
    lyDo:'Nộp thuế GTGT tháng 4/2026',
    chiTiet:[{tkNo:'33311', tkCo:'1121', dienGiai:'Nộp thuế GTGT đầu ra', soTien:25000000}],
    tongTien:25000000, soUNC:'UNC2026/0301', daGhiSo:true, daDoiChieu:true, nguoiLap:'admin'
  },
  {
    id:'UNC00003', loai:'chi', ngayCT:'02/05/2026', ngayHT:'02/05/2026',
    tkNH:'NH01', soTKNguoiNhan:'', tenNguoiNhan:'Nội bộ - Trả lương', nganHangNhan:'Vietcombank',
    nghiepVu:'chi-tra-luong', doiTuong:'NB001', tenDoiTuong:'Bảng lương T4/2026',
    lyDo:'Trả lương nhân viên tháng 4/2026',
    chiTiet:[{tkNo:'334', tkCo:'1121', dienGiai:'Lương tháng 4/2026', soTien:85000000}],
    tongTien:85000000, soUNC:'UNC2026/0201', daGhiSo:true, daDoiChieu:false, nguoiLap:'admin'
  },
];

// ============================================================
// LEGACY GETTERS - giữ tương thích với code cũ (dashboard, purchase, ...)
// dùng AppData.customers / AppData.suppliers
// ============================================================
Object.defineProperty(AppData, 'customers', {
  get(){
    return AppData.partners.filter(p=>p.isCustomer).map(p=>({
      id:p.code, name:p.name, tax:p.taxCode, phone:p.phone,
      address:p.address, debt:p.receivable||0,
      contact:p.contactName||''
    }));
  },
  configurable:true
});
Object.defineProperty(AppData, 'suppliers', {
  get(){
    return AppData.partners.filter(p=>p.isSupplier).map(p=>({
      id:p.code, name:p.name, tax:p.taxCode, phone:p.phone,
      address:p.address, debt:p.payable||0,
      contact:p.contactName||''
    }));
  },
  configurable:true
});

// ============================================================
// DANH MỤC KHO
// ============================================================
AppData.khoVatTu = [
  {ma:'K01', ten:'Kho chính',         tkKho:'1561', diaChi:'Hà Nội',     thuKho:'NV002'},
  {ma:'K02', ten:'Kho phụ',           tkKho:'1561', diaChi:'Hà Nội',     thuKho:'NV002'},
  {ma:'K03', ten:'Kho thành phẩm',    tkKho:'1551', diaChi:'Hà Nội',     thuKho:'NV002'},
  {ma:'K04', ten:'Kho nguyên liệu',   tkKho:'1521', diaChi:'Hà Nội',     thuKho:'NV002'},
  {ma:'K05', ten:'Kho công cụ dụng cụ', tkKho:'153', diaChi:'Hà Nội',    thuKho:'NV002'},
];

// ============================================================
// DANH MỤC VẬT TƯ / HÀNG HÓA
// ============================================================
AppData.vatTu = [
  {ma:'NYLON01',  ten:'Nylon 660gr/m2, LYC52, LYA14, 5mm Loop', dvt:'m2',   tkKho:'1561', tkGiaVon:'632', tkDoanhThu:'5111',
    giaMuaGanNhat:375008, slToiThieu:0, slTonHienTai:189.2, nhomHH:'Vải nylon',  thueSuat:8, maQRBarcode:''},
  {ma:'NYLON02',  ten:'Nylon 660gr/m2, 5mm Loop',              dvt:'m2',   tkKho:'1561', tkGiaVon:'632', tkDoanhThu:'5111',
    giaMuaGanNhat:349972, slToiThieu:0, slTonHienTai:49.78,  nhomHH:'Vải nylon',  thueSuat:8, maQRBarcode:''},
  {ma:'VAI001',   ten:'Vải polyester 300D',                    dvt:'m2',   tkKho:'1561', tkGiaVon:'632', tkDoanhThu:'5111',
    giaMuaGanNhat:100000, slToiThieu:100, slTonHienTai:500,    nhomHH:'Vải may mặc', thueSuat:10, maQRBarcode:''},
  {ma:'VAI002',   ten:'Vải bố cotton 100%',                    dvt:'m2',   tkKho:'1561', tkGiaVon:'632', tkDoanhThu:'5111',
    giaMuaGanNhat:85000,  slToiThieu:100, slTonHienTai:200,    nhomHH:'Vải may mặc', thueSuat:10, maQRBarcode:''},
  {ma:'TP001',    ten:'Thảm nylon 5mm thành phẩm',             dvt:'m2',   tkKho:'1551', tkGiaVon:'632', tkDoanhThu:'5111',
    giaMuaGanNhat:0,      slToiThieu:0,   slTonHienTai:0,      nhomHH:'Thành phẩm',  thueSuat:10, maQRBarcode:''},
  {ma:'VPP001',   ten:'Văn phòng phẩm tổng hợp',               dvt:'bộ',   tkKho:'',     tkGiaVon:'6422',tkDoanhThu:'',
    giaMuaGanNhat:1200000,slToiThieu:0,   slTonHienTai:0,      nhomHH:'VPP',         thueSuat:10, maQRBarcode:''},
  {ma:'CCDC001',  ten:'Máy tính HP ProBook',                   dvt:'cái',  tkKho:'153',  tkGiaVon:'632', tkDoanhThu:'',
    giaMuaGanNhat:18000000,slToiThieu:0,  slTonHienTai:5,      nhomHH:'CCDC',        thueSuat:10, maQRBarcode:''},
  // Dịch vụ thường mua
  {ma:'DV.VC',    ten:'Dịch vụ vận chuyển',                    dvt:'lần',  tkKho:'',     tkGiaVon:'6421',tkDoanhThu:'',
    giaMuaGanNhat:0,      slToiThieu:0,   slTonHienTai:0,      nhomHH:'Dịch vụ',     thueSuat:8,  maQRBarcode:''},
  {ma:'DV.HQ',    ten:'Dịch vụ thông quan',                    dvt:'lần',  tkKho:'',     tkGiaVon:'6421',tkDoanhThu:'',
    giaMuaGanNhat:0,      slToiThieu:0,   slTonHienTai:0,      nhomHH:'Dịch vụ',     thueSuat:8,  maQRBarcode:''},
  {ma:'DV.BX',    ten:'Phí bốc xếp hàng',                      dvt:'lần',  tkKho:'',     tkGiaVon:'6421',tkDoanhThu:'',
    giaMuaGanNhat:0,      slToiThieu:0,   slTonHienTai:0,      nhomHH:'Dịch vụ',     thueSuat:8,  maQRBarcode:''},
];

// ============================================================
// DỮ LIỆU MẪU: ĐƠN MUA HÀNG (PO)
// ============================================================
AppData.purchases = [
  {
    id:'DMH00015', date:'02/04/2026', ngay:'02/04/2026',
    supplier:'NCC001', supplierCode:'NCC001', supplierName:'CÔNG TY TNHH MTV TM THẢM MINH QUANG',
    ncc:'NCC001', tenNcc:'CÔNG TY TNHH MTV TM THẢM MINH QUANG',
    maSoThue:'0301683166',
    diaChi:'466-470 Lý Thái Tổ, P.10, Q.10, TP.HCM',
    nguoiLienHe:'Nguyễn Minh', nvMuaHang:'NV003',
    dienGiai:'Mua hàng cho PO.26040', tinhTrang:'Đang thực hiện',
    dieuKhoan:'30 ngày', soNgayNo:30, ngayGiao:'15/04/2026',
    total:111642948, totalAmount:111642948, tongTien:111642948,
    status:'Chưa thanh toán', donDatHang:'PO.26040',
    items:[
      {ma:'NYLON01', ten:'Nylon 660gr/m2 LYC52, LYA14, 5mm Loop', dvt:'m2', soLuong:189.2, soLuongNhan:0, donGia:375007.93, thanhTien:70951500, thueSuat:8, tienThue:5676120, congTrinh:'CT001', donDatHang:'PO.26040'},
      {ma:'NYLON02', ten:'Nylon 660gr/m2 5mm Loop',               dvt:'m2', soLuong:49.78, soLuongNhan:0, donGia:349971.88, thanhTien:17421600, thueSuat:8, tienThue:1393728, congTrinh:'CT001', donDatHang:'PO.26040'},
      {ma:'DV.VC',   ten:'Chi phí vận chuyển từ kho TQ về kho MQ',dvt:'lần',soLuong:1,    soLuongNhan:0, donGia:15000000,  thanhTien:15000000, thueSuat:8, tienThue:1200000, congTrinh:'CT001', donDatHang:'PO.26040'},
    ],
    hangHoa:[
      {ma:'NYLON01', ten:'Nylon 660gr/m2 LYC52, LYA14, 5mm Loop', dvt:'m2', soLuong:189.2, soLuongNhan:0, donGia:375007.93, thanhTien:70951500, thueSuat:8, tienThue:5676120, congTrinh:'CT001', donDatHang:'PO.26040'},
      {ma:'NYLON02', ten:'Nylon 660gr/m2 5mm Loop',               dvt:'m2', soLuong:49.78, soLuongNhan:0, donGia:349971.88, thanhTien:17421600, thueSuat:8, tienThue:1393728, congTrinh:'CT001', donDatHang:'PO.26040'},
      {ma:'DV.VC',   ten:'Chi phí vận chuyển từ kho TQ về kho MQ',dvt:'lần',soLuong:1,    soLuongNhan:0, donGia:15000000,  thanhTien:15000000, thueSuat:8, tienThue:1200000, congTrinh:'CT001', donDatHang:'PO.26040'},
    ]
  },
  {
    id:'DMH00014', date:'15/03/2026', ngay:'15/03/2026',
    supplier:'NCC002', supplierCode:'NCC002', supplierName:'CTY TNHH SX VẢI PHƯỚC THÀNH',
    ncc:'NCC002', tenNcc:'CTY TNHH SX VẢI PHƯỚC THÀNH',
    maSoThue:'0300100006',
    diaChi:'12 Nguyễn Văn Bảo, Gò Vấp, TP.HCM',
    nguoiLienHe:'Phước', nvMuaHang:'NV003',
    dienGiai:'Mua vải tháng 3', tinhTrang:'Hoàn thành',
    dieuKhoan:'30 ngày', soNgayNo:30, ngayGiao:'20/03/2026',
    total:55000000, totalAmount:55000000, tongTien:55000000,
    status:'Đã thanh toán', donDatHang:'PO.26035',
    items:[
      {ma:'VAI001', ten:'Vải polyester 300D', dvt:'m2', soLuong:500, soLuongNhan:500, donGia:100000, thanhTien:50000000, thueSuat:10, tienThue:5000000, congTrinh:'', donDatHang:'PO.26035'}
    ],
    hangHoa:[
      {ma:'VAI001', ten:'Vải polyester 300D', dvt:'m2', soLuong:500, soLuongNhan:500, donGia:100000, thanhTien:50000000, thueSuat:10, tienThue:5000000, congTrinh:'', donDatHang:'PO.26035'}
    ]
  },
];

// ============================================================
// CHỨNG TỪ MUA HÀNG (Purchase Voucher) - mới
// 5 loại: nhap-kho | khong-qua-kho | nhap-khau-kho | nhap-khau-kk | dich-vu
// ============================================================
AppData.purchaseVouchers = [
  {
    id:'NK00082', loai:'nhap-kho',
    ngayHT:'01/05/2026 08:30:00', ngayCT:'01/05/2026',
    ncc:'NCC002', tenNcc:'CTY TNHH SX VẢI PHƯỚC THÀNH', maSoThue:'0300100006',
    diaChi:'12 Nguyễn Văn Bảo, Gò Vấp', nguoiGiaoHang:'Nguyễn Văn A',
    nvMuaHang:'NV003', dienGiai:'Nhập kho vải PO.26035',
    dieuKhoan:'30 ngày', soNgayNo:30, hanThanhToan:'31/05/2026',
    thanhToan:'Chưa thanh toán', phuongThuc:'Chuyển khoản',
    nhanKemHoaDon:'Nhận kèm hóa đơn',
    loaiTien:'VND', tyGia:1, chietKhau:0,
    poRef:'DMH00014',
    hangHoa:[
      {ma:'VAI001', ten:'Vải polyester 300D', kho:'K01', tkKho:'1561', tkCongNo:'331',
       dvt:'m2', soLuong:200, donGia:100000, thanhTien:20000000,
       thueSuat:10, tienThue:2000000, tkThue:'1331',
       cpPhanBo:0, giaTriNhapKho:20000000,
       congTrinh:'', donDatHang:'PO.26035', kheUocVay:'', khoanMucCP:''}
    ],
    chiPhiMuaHang:[],   // danh sách phí cần phân bổ
    thueNK:[],          // chỉ dùng cho hàng nhập khẩu
    tongTienHang:20000000, tongThueGTGT:2000000, tongCPMH:0,
    tongNK:0, tongTTDB:0, tongBVMT:0, tongCBPG:0,
    tongTT:22000000,
    nguoiLap:'admin', daGhiSo:true
  },
  {
    id:'NK00081', loai:'nhap-khau-kho',
    ngayHT:'10/04/2026 14:00:00', ngayCT:'10/04/2026',
    ncc:'NCC001', tenNcc:'CÔNG TY TNHH MTV TM THẢM MINH QUANG', maSoThue:'0301683166',
    diaChi:'466-470 Lý Thái Tổ, P.10, Q.10', nguoiGiaoHang:'',
    nvMuaHang:'NV003', dienGiai:'Nhập khẩu nylon từ Trung Quốc',
    dieuKhoan:'45 ngày', soNgayNo:45, hanThanhToan:'25/05/2026',
    thanhToan:'Chưa thanh toán', phuongThuc:'Chuyển khoản',
    nhanKemHoaDon:'Hóa đơn đến sau',
    loaiTien:'USD', tyGia:25500, chietKhau:0,
    poRef:'DMH00015',
    hangHoa:[
      {ma:'NYLON01', ten:'Nylon 660gr/m2 LYC52', kho:'K04', tkKho:'1521', tkCongNo:'331',
       dvt:'m2', soLuong:189.2, donGia:375008, thanhTien:70951513,
       thueNK:7095151, thueTTDB:0, thueBVMT:0, thueCBPG:0,
       thueGTGT:6243866, tkThueGTGT:'1331',
       cpPhanBo:0, giaTriNhapKho:78046664,
       congTrinh:'CT001', donDatHang:'PO.26040', kheUocVay:'', khoanMucCP:''},
      {ma:'NYLON02', ten:'Nylon 660gr/m2 5mm Loop', kho:'K04', tkKho:'1521', tkCongNo:'331',
       dvt:'m2', soLuong:49.78, donGia:349972, thanhTien:17421584,
       thueNK:1742158, thueTTDB:0, thueBVMT:0, thueCBPG:0,
       thueGTGT:1533099, tkThueGTGT:'1331',
       cpPhanBo:0, giaTriNhapKho:19163742,
       congTrinh:'CT001', donDatHang:'PO.26040', kheUocVay:'', khoanMucCP:''},
    ],
    chiPhiMuaHang:[],
    thueNK:[
      {loai:'NK',   tkNo:'1521', tkCo:'3333', soTien:8837309, dienGiai:'Thuế nhập khẩu 10%'},
      {loai:'GTGT', tkNo:'1331', tkCo:'33312',soTien:7776965, dienGiai:'Thuế GTGT hàng NK 8%'},
    ],
    tongTienHang:88373097, tongThueGTGT:7776965, tongCPMH:0,
    tongNK:8837309, tongTTDB:0, tongBVMT:0, tongCBPG:0,
    tongTT:104987371,
    nguoiLap:'admin', daGhiSo:true
  }
];

// Liên kết: phí dịch vụ đã đánh dấu "là chi phí mua hàng"
// để picker phân bổ chi phí có thể hiện danh sách.
AppData.serviceCosts = [];

function getCustomers(){ return AppData.partners.filter(p=>p.isCustomer); }
function getSuppliers(){ return AppData.partners.filter(p=>p.isSupplier); }
function getDualPartners(){ return AppData.partners.filter(p=>p.isCustomer && p.isSupplier); }

// ============================================================
// CÁC DANH MỤC BỔ SUNG — dùng bởi CategoriesModule
// ============================================================

// Nhóm vật tư hàng hóa
AppData.nhomHang = [
  {ma:'NH01', ten:'Nguyên liệu',  moTa:'Vật tư đầu vào'},
  {ma:'NH02', ten:'Thành phẩm',   moTa:'Sản phẩm hoàn chỉnh'},
  {ma:'NH03', ten:'Công cụ',      moTa:'Dụng cụ sản xuất'},
  {ma:'NH04', ten:'Vải nylon',    moTa:''},
  {ma:'NH05', ten:'Vải may mặc',  moTa:''},
  {ma:'NH06', ten:'Dịch vụ',      moTa:''},
];

// Đơn vị tính
AppData.donViTinh = [
  {ma:'m2',  ten:'Mét vuông', moTa:''},
  {ma:'cái', ten:'Cái',       moTa:''},
  {ma:'kg',  ten:'Kilogram',  moTa:''},
  {ma:'lít', ten:'Lít',       moTa:''},
  {ma:'hộp', ten:'Hộp',       moTa:''},
  {ma:'bộ',  ten:'Bộ',        moTa:''},
  {ma:'lần', ten:'Lần',       moTa:''},
];

// Nhóm khách hàng / nhà cung cấp
AppData.nhomDoiTuong = [
  {ma:'NK01', ten:'Khách lẻ',        loai:'Khách hàng',   moTa:''},
  {ma:'NK02', ten:'Khách sỉ',        loai:'Khách hàng',   moTa:''},
  {ma:'NN01', ten:'NCC trong nước',  loai:'Nhà cung cấp', moTa:''},
  {ma:'NN02', ten:'NCC nước ngoài',  loai:'Nhà cung cấp', moTa:''},
];

// Ngân hàng (danh mục)
AppData.nganHangDM = [
  {ma:'VCB',  ten:'Vietcombank',  vietTat:'VCB',  web:'vietcombank.com.vn'},
  {ma:'VTB',  ten:'VietinBank',   vietTat:'VTB',  web:'vietinbank.vn'},
  {ma:'BIDV', ten:'BIDV',         vietTat:'BIDV', web:'bidv.com.vn'},
  {ma:'TCB',  ten:'Techcombank',  vietTat:'TCB',  web:'techcombank.com.vn'},
  {ma:'MB',   ten:'MB Bank',      vietTat:'MB',   web:'mbbank.com.vn'},
  {ma:'ACB',  ten:'ACB',          vietTat:'ACB',  web:'acb.com.vn'},
];

// Điều khoản thanh toán
AppData.dieuKhoanTT = [
  {ma:'TT01', ten:'Thanh toán ngay', soNgay:0,  moTa:''},
  {ma:'TT02', ten:'Net 15',          soNgay:15, moTa:'Thanh toán trong 15 ngày'},
  {ma:'TT03', ten:'Net 30',          soNgay:30, moTa:'Thanh toán trong 30 ngày'},
  {ma:'TT04', ten:'Net 45',          soNgay:45, moTa:'Thanh toán trong 45 ngày'},
  {ma:'TT05', ten:'Net 60',          soNgay:60, moTa:'Thanh toán trong 60 ngày'},
];

// Mục thu / chi
AppData.mucThuChi = [
  {ma:'T01', ten:'Thu bán hàng',      loai:'Thu', tk:'511', moTa:''},
  {ma:'T02', ten:'Thu lãi ngân hàng', loai:'Thu', tk:'515', moTa:''},
  {ma:'C01', ten:'Chi mua hàng',      loai:'Chi', tk:'156', moTa:''},
  {ma:'C02', ten:'Chi lương',         loai:'Chi', tk:'334', moTa:''},
  {ma:'C03', ten:'Chi điện nước',     loai:'Chi', tk:'642', moTa:''},
];

// Loại tiền
AppData.loaiTienDM = [
  {ma:'VND', ten:'Việt Nam Đồng', kyHieu:'₫', tyGia:1},
  {ma:'USD', ten:'Đô la Mỹ',     kyHieu:'$', tyGia:25400},
  {ma:'EUR', ten:'Euro',          kyHieu:'€', tyGia:27800},
  {ma:'CNY', ten:'Nhân dân tệ',  kyHieu:'¥', tyGia:3500},
  {ma:'JPY', ten:'Yên Nhật',      kyHieu:'¥', tyGia:170},
];

// Loại chứng từ
AppData.loaiChungTu = [
  {ma:'PT',  ten:'Phiếu thu',        kyHieu:'PT',  tk:'111,112'},
  {ma:'PC',  ten:'Phiếu chi',        kyHieu:'PC',  tk:'111,112'},
  {ma:'NK',  ten:'Phiếu nhập kho',   kyHieu:'PN',  tk:'156'},
  {ma:'XK',  ten:'Phiếu xuất kho',   kyHieu:'PX',  tk:'156'},
  {ma:'HD',  ten:'Hóa đơn GTGT',     kyHieu:'HD',  tk:'131,331'},
  {ma:'DMH', ten:'Đơn mua hàng',     kyHieu:'ĐMH', tk:'331'},
];

// Loại công trình
AppData.loaiCongTrinh = [
  {ma:'LCT01', ten:'Xây dựng', moTa:''},
  {ma:'LCT02', ten:'Sản xuất', moTa:''},
  {ma:'LCT03', ten:'Dịch vụ',  moTa:''},
];

// Loại CCDC
AppData.loaiCCDC = [
  {ma:'CC01', ten:'Dụng cụ văn phòng', tk:'153', ppPB:'Phân bổ 1 lần',    soKy:1},
  {ma:'CC02', ten:'Máy móc nhỏ',       tk:'153', ppPB:'Phân bổ nhiều kỳ', soKy:12},
];

// Loại tài sản cố định
AppData.loaiTSCD = [
  {ma:'TS01', ten:'Nhà xưởng',   tkNG:'211', tkHM:'214', tkKH:'6274', tgKH:20, ppKH:'Đường thẳng'},
  {ma:'TS02', ten:'Máy móc TB',  tkNG:'211', tkHM:'214', tkKH:'6274', tgKH:10, ppKH:'Đường thẳng'},
  {ma:'TS03', ten:'Phương tiện', tkNG:'211', tkHM:'214', tkKH:'6274', tgKH:8,  ppKH:'Đường thẳng'},
  {ma:'TS04', ten:'Thiết bị VP', tkNG:'211', tkHM:'214', tkKH:'6274', tgKH:5,  ppKH:'Đường thẳng'},
];

// Tài khoản ngầm định
AppData.tkNgamDinh = [
  {nghiepVu:'Mua hàng nhập kho',   tkNo:'156',  tkCo:'331',  moTa:''},
  {nghiepVu:'Bán hàng',            tkNo:'131',  tkCo:'511',  moTa:''},
  {nghiepVu:'Thu tiền mặt',        tkNo:'111',  tkCo:'131',  moTa:''},
  {nghiepVu:'Chi tiền mặt',        tkNo:'331',  tkCo:'111',  moTa:''},
  {nghiepVu:'Thuế GTGT đầu vào',   tkNo:'133',  tkCo:'331',  moTa:''},
  {nghiepVu:'Thuế GTGT đầu ra',    tkNo:'131',  tkCo:'3331', moTa:''},
];

// ============================================================
// KHỞI TẠO DỮ LIỆU KHO TỪ CHỨNG TỪ MUA HÀNG ĐÃ LƯU
// Tự động tạo phiếu nhập kho cho các NK đã ghi sổ
// ============================================================
AppData.whPhieuNhap = [];
AppData.whPhieuXuat = [];
AppData.whPhieuKiemKe = [];

(function seedWarehouseFromPurchase(){
  var prefix = 'PN';
  var counter = 0;
  (AppData.purchaseVouchers||[]).forEach(function(v){
    if (v.loai!=='nhap-kho' && v.loai!=='nhap-khau-kho') return;
    // Không tạo trùng
    var alreadyExists = AppData.whPhieuNhap.some(function(p){return p.nguonId===v.id;});
    if (alreadyExists) return;
    counter++;
    var pn = {
      id: prefix + ('00000'+counter).slice(-5),
      ngay: v.ngayCT || v.ngayHT || '',
      loai: 'nhap-mh',
      ghiChu: 'Nhập từ ' + v.id + ' - ' + (v.dienGiai||''),
      nguonId: v.id,
      hangHoa: (v.hangHoa||[])
        .filter(function(h){ return h.ma && h.ma.toUpperCase()!=='CPMH' && h.soLuong>0; })
        .map(function(h){
          // map mã kho → tên kho
          var khoObj = (AppData.khoVatTu||[]).find(function(k){return k.ma===h.kho||k.ten===h.kho;});
          return {
            ma: h.ma, ten: h.ten, dvt: h.dvt,
            kho: khoObj ? khoObj.ten : (h.kho||'Kho chính'),
            soLuong: h.soLuong||0,
            donGia: (h.giaTriNhapKho&&h.soLuong>0) ? Math.round(h.giaTriNhapKho/h.soLuong) : (h.donGia||0)
          };
        })
    };
    if (pn.hangHoa.length > 0) AppData.whPhieuNhap.push(pn);
  });
})();
