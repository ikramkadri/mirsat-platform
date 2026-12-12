import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  GraduationCap,
  Heart,
  HeartHandshake,
  Home,
  MessageCircle,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UserRound,
  UserRoundCheck,
  Video,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

type Role = 'ولي أمر' | 'تلميذ' | 'أستاذ' | 'مختص'
type Screen = 'home' | 'triage' | 'specialists' | 'dashboard'

type Specialist = {
  id: number
  name: string
  title: string
  specialization: string
  experience: string
  rating: string
  initials: string
  color: string
  times: string[]
}

type Appointment = {
  id: string
  specialist: Specialist
  day: string
  time: string
  sessionType: string
  paymentMethod: string
  price: number
  paymentStatus: 'مؤكد' | 'مجاني'
}

const specialists: Specialist[] = [
  {
    id: 1,
    name: 'د. ياسمين بن صالح',
    title: 'أخصائية نفسية عيادية',
    specialization: 'علم النفس',
    experience: '12 سنة خبرة',
    rating: '4.9',
    initials: 'يب',
    color: 'bg-rose-100 text-rose-700',
    times: ['09:30', '11:00', '16:30'],
  },
  {
    id: 2,
    name: 'أ. مراد بوعلام',
    title: 'مختص في علم اجتماع التربية',
    specialization: 'علم اجتماع التربية',
    experience: '9 سنوات خبرة',
    rating: '4.8',
    initials: 'مب',
    color: 'bg-teal-100 text-teal-700',
    times: ['10:00', '13:30', '17:00'],
  },
  {
    id: 3,
    name: 'د. نادية قاسمي',
    title: 'مستشارة أسرية واجتماعية',
    specialization: 'علم الاجتماع',
    experience: '11 سنة خبرة',
    rating: '5.0',
    initials: 'نق',
    color: 'bg-amber-100 text-amber-700',
    times: ['09:00', '14:00', '18:00'],
  },
  {
    id: 4,
    name: 'أ. سفيان رحماني',
    title: 'مستشار توجيه مدرسي ومهني',
    specialization: 'مستشار توجيه',
    experience: '8 سنوات خبرة',
    rating: '4.9',
    initials: 'سر',
    color: 'bg-sky-100 text-sky-700',
    times: ['08:30', '12:00', '15:30'],
  },
]

const dimensions = [
  {
    title: 'الإرشاد الأسري',
    text: 'تعزيز الحوار والتفاهم داخل الأسرة.',
    icon: HeartHandshake,
    tint: 'bg-rose-50 text-rose-600',
  },
  {
    title: 'الدعم المدرسي',
    text: 'مساندة التلميذ في مساره وتعلّمه.',
    icon: GraduationCap,
    tint: 'bg-sky-50 text-sky-700',
  },
  {
    title: 'الصحة النفسية',
    text: 'مساحة آمنة لفهم المشاعر والتعامل معها.',
    icon: Brain,
    tint: 'bg-violet-50 text-violet-700',
  },
  {
    title: 'الاندماج الاجتماعي',
    text: 'بناء علاقات صحية وشعور بالانتماء.',
    icon: Users,
    tint: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'التوجيه المهني',
    text: 'اكتشاف الميول واختيار المسار المناسب.',
    icon: BookOpen,
    tint: 'bg-amber-50 text-amber-700',
  },
]

const issueOptionsByRole: Record<Exclude<Role, 'مختص'>, string[]> = {
  'تلميذ': [
    'تعثر دراسي وقلق امتحانات',
    'تنمر أو صعوبة اندماج',
    'حيرة في التوجيه الدراسي',
    'ضغط نفسي',
  ],
  'ولي أمر': [
    'خلافات أسرية وتأثيرها على الأبناء',
    'صعوبة التواصل والحوار مع الأبناء',
    'متابعة تعثر أو سلوك الأبناء',
  ],
  'أستاذ': [
    'إدارة سلوكيات وصعوبات القسم',
    'تحسين التواصل التربوي مع الأولياء',
    'رصد حالات التنمر أو الانعزال لدى التلاميذ',
    'ضغوط العمل التربوي',
  ],
}

const initialUserTasks = [
  'تخصيص 20 دقيقة يومياً لحوار هادئ دون مشتتات',
  'تنظيم جدول مراجعة أسبوعي مع فترات راحة',
  'مشاركة ملاحظة إيجابية واحدة كل يوم',
]

const sessionLink = 'https://meet.jit.si/Mirsa-Session-2026'

function getRecommendedSpecialty(role: Exclude<Role, 'مختص'>, issue: string) {
  if (issue.includes('توجيه')) return 'مستشار توجيه'
  if (issue.includes('تنمر') || issue.includes('ضغط نفسي') || issue.includes('ضغوط العمل')) {
    return 'علم النفس'
  }
  if (issue.includes('أسري') || issue.includes('تواصل') || issue.includes('الأولياء')) {
    return 'علم الاجتماع'
  }
  if (role === 'أستاذ' || issue.includes('دراسي') || issue.includes('القسم') || issue.includes('الأبناء')) {
    return 'علم اجتماع التربية'
  }
  return 'علم النفس'
}

function getTriageTips(role: Exclude<Role, 'مختص'>, issue: string) {
  if (role === 'ولي أمر') {
    if (issue.includes('خلافات أسرية')) {
      return [
        'اختاروا وقتاً هادئاً للحوار بعيداً عن لحظة الخلاف أو التوتر.',
        'عبّروا عن الاحتياجات بصيغة هادئة، واتفقوا على خطوة صغيرة مشتركة.',
        'طمئنوا الأبناء أن الخلاف ليس مسؤوليتهم، واطلبوا دعماً مختصاً عند الحاجة.',
      ]
    }
    if (issue.includes('التواصل')) {
      return [
        'خصصوا وقتاً يومياً قصيراً للاستماع دون مقاطعة أو استعجال الحلول.',
        'استخدموا أسئلة مفتوحة مثل: ما أكثر شيء شغلك اليوم؟',
        'لاحظوا محاولات التواصل الإيجابية وعززوها بتقدير واضح.',
      ]
    }
    return [
      'ناقشوا السلوك بهدوء مع التركيز على الموقف لا على وصف الابن أو الابنة.',
      'اتفقوا على روتين بسيط للمذاكرة والراحة، وراجعوه معاً أسبوعياً.',
      'نسّقوا مع المدرسة عند الحاجة، وشاركوا المختص بالملاحظات الضرورية فقط.',
    ]
  }
  if (role === 'أستاذ') {
    if (issue.includes('التواصل')) {
      return [
        'ابدأ التواصل مع الولي بملاحظة محددة وإيجابية حول التلميذ.',
        'استمع إلى وجهة نظر الأسرة قبل الاتفاق على خطوة متابعة مشتركة.',
        'حافظ على خصوصية التلميذ واجعل التواصل منتظماً وواضح الهدف.',
      ]
    }
    if (issue.includes('تنمر')) {
      return [
        'تعامل مع البلاغ بجدية، وأمّن مساحة آمنة للتلميذ للإفصاح.',
        'سجّل الوقائع بموضوعية واتبع إجراءات الحماية المعتمدة في المؤسسة.',
        'نسّق مع الأسرة والفريق المختص دون كشف معلومات غير ضرورية.',
      ]
    }
    if (issue.includes('ضغوط')) {
      return [
        'حدد أكثر المواقف ضغطاً ورتبها حسب الأولوية وما يمكن التحكم به.',
        'خصص فترات استراحة قصيرة واطلب تبادل الدعم مع زميل موثوق.',
        'استفد من قنوات المساندة المهنية المتاحة في المؤسسة.',
      ]
    }
    return [
      'حدد السلوك أو صعوبة القسم بصورة قابلة للملاحظة دون تعميم.',
      'اعتمد توقعات صفية واضحة وتعزيزاً إيجابياً متسقاً.',
      'ناقش خطة دعم مناسبة مع الأسرة وفريق المؤسسة عند الحاجة.',
    ]
  }
  if (issue.includes('توجيه')) {
    return [
      'دوّن المواد والأنشطة التي تثير اهتمامك وما تشعر أنك تجيده.',
      'اجمع معلومات موثوقة عن المسارات الدراسية قبل اتخاذ القرار.',
      'ناقش خياراتك مع مستشار التوجيه وشخص بالغ تثق به.',
    ]
  }
  if (issue.includes('تنمر')) {
    return [
      'أخبر شخصاً بالغاً تثق به بما يحدث، ولا تواجه الموقف وحدك.',
      'دوّن متى وأين تتكرر المواقف، واطلب دعماً من فريق المدرسة.',
      'اقترب من زميل أو مجموعة تشعرك بالأمان والانتماء.',
    ]
  }
  if (issue.includes('ضغط نفسي')) {
    return [
      'سمّ المشاعر التي تمر بها وتحدث عنها مع شخص بالغ تثق به.',
      'حافظ على روتين يومي بسيط يشمل الراحة والنوم والنشاط المحبب.',
      'اطلب مساندة مختص إذا استمر الضغط أو أثر في يومك ودراستك.',
    ]
  }
  return [
    'قسّم المراجعة إلى فترات قصيرة تتخللها استراحات منتظمة.',
    'تحدث مع شخص تثق به عن مصادر القلق وما يساعدك على الهدوء.',
    'اطلب من المدرسة أو الأسرة دعماً عملياً يناسب احتياجك.',
  ]
}

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [role, setRole] = useState<Role>('ولي أمر')
  const [triageStep, setTriageStep] = useState(0)
  const [triageRole, setTriageRole] = useState<Exclude<Role, 'مختص'>>('ولي أمر')
  const [issue, setIssue] = useState(issueOptionsByRole['ولي أمر'][0])
  const [urgency, setUrgency] = useState('متوسطة')
  const [note, setNote] = useState('')
  const [triageComplete, setTriageComplete] = useState(false)
  const [specialtyFilter, setSpecialtyFilter] = useState('الكل')
  const [specialistSearch, setSpecialistSearch] = useState('')
  const [activeSpecialist, setActiveSpecialist] = useState<Specialist | null>(null)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingDay, setBookingDay] = useState('الأحد 15 ديسمبر')
  const [bookingTime, setBookingTime] = useState('')
  const [sessionType, setSessionType] = useState('فردية')
  const [paymentMethod, setPaymentMethod] = useState('البطاقة الذهبية / CIB')
  const [paymentReference, setPaymentReference] = useState('')
  const [bookingConfirmed, setBookingConfirmed] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: 'demo-appointment',
      specialist: specialists[1],
      day: 'الأحد 15 ديسمبر',
      time: '10:00',
      sessionType: 'إرشاد تربوي',
      paymentMethod: 'جلسة استكشافية مجانية',
      price: 0,
      paymentStatus: 'مجاني',
    },
  ])
  const [userTasks, setUserTasks] = useState<string[]>(initialUserTasks)
  const [completedTasks, setCompletedTasks] = useState<string[]>([initialUserTasks[2]])
  const [selectedCase, setSelectedCase] = useState('ليان ب.')
  const [privateNotes, setPrivateNotes] = useState('')
  const [savedNotes, setSavedNotes] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [recommendationSent, setRecommendationSent] = useState(false)
  const filteredSpecialists = useMemo(
    () =>
      specialtyFilter === 'الكل'
        ? specialists.filter((person) => person.name.includes(specialistSearch.trim()))
        : specialists.filter(
            (person) =>
              person.specialization === specialtyFilter &&
              person.name.includes(specialistSearch.trim()),
          ),
    [specialtyFilter, specialistSearch],
  )

  const navigate = (nextScreen: Screen) => {
    setScreen(nextScreen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const chooseRole = (nextRole: Role) => {
    setRole(nextRole)
    if (nextRole === 'مختص') {
      navigate('dashboard')
    } else {
      setTriageRole(nextRole)
      setIssue(issueOptionsByRole[nextRole][0])
      navigate(nextRole === 'أستاذ' ? 'triage' : 'dashboard')
    }
  }

  const beginTriage = () => {
    setTriageStep(0)
    setTriageComplete(false)
    setTriageRole(role === 'مختص' ? 'ولي أمر' : role)
    navigate('triage')
  }

  const openBooking = (person: Specialist) => {
    setActiveSpecialist(person)
    setBookingDay('الأحد 15 ديسمبر')
    setBookingTime(person.times[0])
    setSessionType(role === 'أستاذ' ? 'إرشاد تربوي' : 'فردية')
    setPaymentMethod('البطاقة الذهبية / CIB')
    setPaymentReference('')
    setBookingConfirmed(false)
    setBookingOpen(true)
  }

  const confirmBooking = () => {
    if (!activeSpecialist || !bookingTime) return
    const isFree = paymentMethod === 'جلسة استكشافية مجانية'
    setAppointments((current) => [
      ...current,
      {
        id: `appointment-${Date.now()}`,
        specialist: activeSpecialist,
        day: bookingDay,
        time: bookingTime,
        sessionType,
        paymentMethod,
        price: isFree ? 0 : 1500,
        paymentStatus: isFree ? 'مجاني' : 'مؤكد',
      },
    ])
    setBookingConfirmed(true)
  }

  const addRecommendationToPlan = () => {
    const task = recommendation.trim()
    if (!task) return
    setUserTasks((current) => current.includes(task) ? current : [...current, task])
    setRecommendationSent(true)
  }

  const navItems: { id: Screen; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'triage', label: 'التوجيه الذكي', icon: Sparkles },
    { id: 'specialists', label: 'المختصون والحجز', icon: UserRoundCheck },
    { id: 'dashboard', label: 'لوحة المتابعة', icon: NotebookPen },
  ]

  const triageProgress = triageComplete ? 100 : ((triageStep + 1) / 3) * 100

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 text-right"
            aria-label="العودة إلى الرئيسية"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm">
              <span className="text-xl font-bold">م</span>
            </span>
            <span>
              <span className="block text-lg font-bold tracking-tight text-slate-900">
                مِرساة
              </span>
              <span className="block text-[11px] text-slate-500">
                للإرشاد التربوي والأسري
              </span>
            </span>
          </button>

          <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 md:order-2 md:w-auto md:pb-0">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => navigate(id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  screen === id
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="size-4" />
                {label}
                {id === 'triage' && <span className="text-[10px]">AI</span>}
              </button>
            ))}
          </nav>

          <div className="order-2 flex items-center gap-2 md:order-3">
            <span className="hidden text-xs text-slate-500 sm:inline">معاينة كـ</span>
            <Select value={role} onValueChange={(value) => chooseRole(value as Role)}>
              <SelectTrigger className="w-[132px] rounded-xl border-slate-200 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ولي أمر">ولي أمر</SelectItem>
                <SelectItem value="تلميذ">تلميذ</SelectItem>
                <SelectItem value="أستاذ">أستاذ</SelectItem>
                <SelectItem value="مختص">مختص</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
        {screen === 'home' && (
          <HomeScreen
            onStart={beginTriage}
            onSpecialists={() => navigate('specialists')}
            onRole={chooseRole}
          />
        )}
        {screen === 'triage' && (
          <TriageScreen
            currentStep={triageStep}
            progress={triageProgress}
            role={triageRole}
            issue={issue}
            urgency={urgency}
            note={note}
            complete={triageComplete}
            onRoleChange={(nextRole) => {
              setTriageRole(nextRole)
              setRole(nextRole)
              setIssue(issueOptionsByRole[nextRole][0])
            }}
            onIssueChange={setIssue}
            onUrgencyChange={setUrgency}
            onNoteChange={setNote}
            onNext={() => {
              if (triageStep < 2) setTriageStep((step) => step + 1)
              else setTriageComplete(true)
            }}
            onBack={() => setTriageStep((step) => Math.max(0, step - 1))}
            onReset={() => {
              setTriageComplete(false)
              setTriageStep(0)
            }}
            onBook={() => {
              setSpecialtyFilter(getRecommendedSpecialty(triageRole, issue))
              setRole(triageRole)
              navigate('specialists')
            }}
          />
        )}
        {screen === 'specialists' && (
          <SpecialistsScreen
            people={filteredSpecialists}
            filter={specialtyFilter}
            onFilterChange={setSpecialtyFilter}
            search={specialistSearch}
            onSearchChange={setSpecialistSearch}
            onBook={openBooking}
          />
        )}
        {screen === 'dashboard' && (
          <DashboardScreen
            role={role}
            completedTasks={completedTasks}
            userTasks={userTasks}
            appointments={appointments}
            onToggleTask={(task) =>
              setCompletedTasks((current) =>
                current.includes(task)
                  ? current.filter((item) => item !== task)
                  : [...current, task],
              )
            }
            onBook={() => openBooking(specialists[1])}
            onJoin={() => window.open(sessionLink, '_blank', 'noopener,noreferrer')}
            selectedCase={selectedCase}
            onSelectCase={setSelectedCase}
            privateNotes={privateNotes}
            onPrivateNotesChange={setPrivateNotes}
            savedNotes={savedNotes}
            onSaveNotes={() => setSavedNotes(privateNotes)}
            recommendation={recommendation}
            onRecommendationChange={(value) => {
              setRecommendation(value)
              setRecommendationSent(false)
            }}
            recommendationSent={recommendationSent}
            onSendRecommendation={() => {
              addRecommendationToPlan()
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>مِرساة — معاً نحو بيئة تربوية أكثر أماناً واحتواءً.</p>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-teal-700" />
            <span>خصوصيتك وأمانك أولوية</span>
          </div>
        </div>
      </footer>

      <BookingDialog
        open={bookingOpen}
        onOpenChange={setBookingOpen}
        person={activeSpecialist}
        day={bookingDay}
        time={bookingTime}
        type={sessionType}
        paymentMethod={paymentMethod}
        paymentReference={paymentReference}
        confirmed={bookingConfirmed}
        onDayChange={setBookingDay}
        onTimeChange={setBookingTime}
        onTypeChange={setSessionType}
        onPaymentMethodChange={setPaymentMethod}
        onPaymentReferenceChange={setPaymentReference}
        onConfirm={confirmBooking}
      />
    </div>
  )
}

function HomeScreen({
  onStart,
  onSpecialists,
  onRole,
}: {
  onStart: () => void
  onSpecialists: () => void
  onRole: (role: Role) => void
}) {
  const roleCards: { role: Role; label: string; detail: string; icon: typeof UserRound }[] = [
    { role: 'تلميذ', label: 'أنا تلميذ', detail: 'أحتاج مساحة آمنة لأتحدث', icon: GraduationCap },
    { role: 'ولي أمر', label: 'أنا ولي أمر', detail: 'أبحث عن دعم لأسرتي', icon: Heart },
    { role: 'أستاذ', label: 'أنا أستاذ', detail: 'أساند تلاميذي بشكل أفضل', icon: BookOpen },
    { role: 'مختص', label: 'أنا مختص', detail: 'أقدم خبرتي ومساندتي', icon: UserRoundCheck },
  ]

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-700 px-6 py-10 text-white shadow-xl shadow-teal-900/10 sm:px-10 lg:px-16 lg:py-16">
        <div className="absolute -left-20 -top-20 size-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-28 right-1/3 size-80 rounded-full bg-emerald-300/10" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="max-w-2xl">
            <Badge className="mb-5 border border-white/20 bg-white/10 px-3 py-1 text-white hover:bg-white/10">
              <Sparkles className="ml-1 size-3" />
              مساحة آمنة لكل أفراد المجتمع المدرسي
            </Badge>
            <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
              كل خطوة نحو الفهم،
              <br />
              <span className="text-teal-100">تبدأ بالإنصات.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-teal-50 sm:text-lg">
              نصل البيت بالمدرسة وبالمختصين، لنرافق التلميذ والأسرة في مواجهة التحديات
              المدرسية والنفسية والاجتماعية، ونبني معاً طريقاً أوضح للنمو والطمأنينة.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="h-12 rounded-xl bg-white px-5 text-teal-800 hover:bg-teal-50"
                onClick={onStart}
              >
                <Sparkles className="ml-2 size-4" />
                ابدأ التوجيه الذكي الآن
                <ArrowLeft className="mr-2 size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-white/30 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white"
                onClick={onSpecialists}
              >
                تصفح المختصين
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-teal-100">
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4" /> توجيه أولي سهل وآمن</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4" /> مختصون موثوقون</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-[2rem] border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-teal-100">رحلتك تبدأ هنا</p>
                  <p className="mt-1 text-xl font-semibold">لسنا وحدنا</p>
                </div>
                <div className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
                  <HeartHandshake className="size-6" />
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {[
                  ['البيت', 'حوار ودعم'],
                  ['المدرسة', 'فهم ومرافقة'],
                  ['المختص', 'خبرة وتوجيه'],
                ].map(([title, detail], index) => (
                  <div key={title} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-sm font-bold">
                      0{index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold">{title}</p>
                      <p className="text-xs text-teal-100">{detail}</p>
                    </div>
                    <ArrowLeft className="size-4 text-teal-100" />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-300/15 p-3 text-sm text-emerald-50">
                <ShieldCheck className="size-5 shrink-0" />
                <span>إرشاد متكامل يحترم خصوصية كل حالة</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-teal-700">من أين تحب أن تبدأ؟</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">مِرساة معك في كل دور</h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-slate-500">
            اختر المسار الأقرب إليك، وستجد أدوات وإرشادات تناسب احتياجك.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roleCards.map(({ role, label, detail, icon: Icon }) => (
            <button type="button" key={role} onClick={() => onRole(role)} className="text-right">
              <Card className="h-full rounded-2xl border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                      <Icon className="size-6" />
                    </span>
                    <ArrowLeft className="size-4 text-slate-400" />
                  </div>
                  <h3 className="mt-5 font-bold text-slate-900">{label}</h3>
                  <p className="mt-1 text-sm text-slate-500">{detail}</p>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 text-center">
          <p className="text-sm font-semibold text-teal-700">رعاية تنظر إلى الصورة كاملة</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">خمسة أبعاد، واهتمام واحد بالإنسان</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500">
            لأن التوازن يبدأ من فهم الظروف المحيطة، تجمع مِرساة بين جوانب الحياة التي
            تؤثر في رحلة التلميذ والأسرة.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {dimensions.map(({ title, text, icon: Icon, tint }) => (
            <Card key={title} className="rounded-2xl border-slate-200 shadow-sm">
              <CardContent className="p-5">
                <span className={`flex size-11 items-center justify-center rounded-xl ${tint}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-teal-100 bg-teal-50/70 p-6 sm:flex-row sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-sm">
            <MessageCircle className="size-6" />
          </span>
          <div>
            <h2 className="font-bold text-slate-900">لست متأكداً من الخطوة التالية؟</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">أجب عن أسئلة قصيرة لنقترح عليك نقطة بداية مناسبة.</p>
          </div>
        </div>
        <Button className="h-11 shrink-0 rounded-xl bg-teal-700 px-5 hover:bg-teal-800" onClick={onStart}>
          اكتشف مسارك
          <ArrowLeft className="mr-2 size-4" />
        </Button>
      </section>
    </div>
  )
}

function TriageScreen({
  currentStep,
  progress,
  role,
  issue,
  urgency,
  note,
  complete,
  onRoleChange,
  onIssueChange,
  onUrgencyChange,
  onNoteChange,
  onNext,
  onBack,
  onReset,
  onBook,
}: {
  currentStep: number
  progress: number
  role: Exclude<Role, 'مختص'>
  issue: string
  urgency: string
  note: string
  complete: boolean
  onRoleChange: (role: Exclude<Role, 'مختص'>) => void
  onIssueChange: (issue: string) => void
  onUrgencyChange: (urgency: string) => void
  onNoteChange: (note: string) => void
  onNext: () => void
  onBack: () => void
  onReset: () => void
  onBook: () => void
}) {
  const recommendation =
    getRecommendedSpecialty(role, issue)
  const tips = getTriageTips(role, issue)
  const roleIssues = issueOptionsByRole[role]

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <Badge variant="secondary" className="bg-teal-100 text-teal-800 hover:bg-teal-100">
          <Sparkles className="ml-1 size-3" />
          توجيه مبدئي ذكي
        </Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">لنبحث عن نقطة بداية مناسبة</h1>
        <p className="mt-2 text-slate-500">أسئلة قصيرة تساعدنا على اقتراح نوع الدعم الأقرب لاحتياجك.</p>
      </div>

      <Card className="rounded-3xl border-slate-200 bg-white shadow-sm">
        <CardHeader className="px-6 pt-6 sm:px-8 sm:pt-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg font-bold text-slate-900">
                {complete ? 'تحليل المساعد الذكي المبدئي' : `الخطوة ${currentStep + 1} من 3`}
              </CardTitle>
              <CardDescription className="mt-1">
                {complete ? 'اقتراح أولي مبني على المعلومات التي شاركتها.' : 'يمكنك تعديل إجاباتك قبل إنهاء التوجيه.'}
              </CardDescription>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              {complete ? <CheckCircle2 className="size-5" /> : <CircleHelp className="size-5" />}
            </span>
          </div>
          <Progress value={progress} className="mt-5 h-2 rounded-full bg-slate-100 [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:bg-teal-600" />
        </CardHeader>
        <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
          {!complete ? (
            <div className="mt-5 min-h-64">
              {currentStep === 0 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900">ما صفتك بالنسبة إلى الحالة؟</h2>
                  <p className="mt-2 text-sm text-slate-500">اختر الدور الذي يصفك بشكل أفضل.</p>
                  <RadioGroup
                    value={role}
                    onValueChange={(value) => onRoleChange(value as Exclude<Role, 'مختص'>)}
                    className="mt-5 grid gap-3 sm:grid-cols-3"
                  >
                    {(['ولي أمر', 'تلميذ', 'أستاذ'] as Role[]).map((item) => (
                      <label key={item} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${role === item ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <RadioGroupItem value={item} />
                        <span className="font-medium text-slate-800">{item}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
              )}
              {currentStep === 1 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900">ما طبيعة الإشكال الأقرب لما تمر به؟</h2>
                  <p className="mt-2 text-sm text-slate-500">لا توجد إجابة صحيحة أو خاطئة؛ اختر الأقرب فقط.</p>
                  <RadioGroup
                    value={issue}
                    onValueChange={(value) => onIssueChange(value ?? roleIssues[0])}
                    className="mt-5 grid gap-3 sm:grid-cols-2"
                  >
                    {roleIssues.map((item) => (
                      <label key={item} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${issue === item ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <RadioGroupItem value={item} />
                        <span className="text-sm font-medium text-slate-800">{item}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
              )}
              {currentStep === 2 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900">ما مدى استعجال الحالة؟</h2>
                  <p className="mt-2 text-sm text-slate-500">يساعدنا ذلك على اقتراح الخطوة المناسبة دون إصدار تشخيص.</p>
                  <RadioGroup
                    value={urgency}
                    onValueChange={(value) => onUrgencyChange(value ?? 'متوسطة')}
                    className="mt-5 grid gap-3 sm:grid-cols-3"
                  >
                    {['منخفضة', 'متوسطة', 'عالية'].map((item) => (
                      <label key={item} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${urgency === item ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <RadioGroupItem value={item} />
                        <span className="font-medium text-slate-800">{item}</span>
                      </label>
                    ))}
                  </RadioGroup>
                  {urgency === 'عالية' && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                      إذا كان هناك خطر مباشر على سلامة أي شخص، تواصل فوراً مع شخص بالغ موثوق أو خدمات الطوارئ المحلية. لا تنتظر توجيهاً عبر المنصة.
                    </div>
                  )}
                  <label htmlFor="triage-note" className="mt-5 block text-sm font-semibold text-slate-700">ملاحظة قصيرة (اختياري)</label>
                  <Textarea
                    id="triage-note"
                    value={note}
                    onChange={(event) => onNoteChange(event.target.value)}
                    placeholder="ما الذي تود أن يعرفه المختص؟"
                    className="mt-2 min-h-24 rounded-xl border-slate-200"
                  />
                </div>
              )}
              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                {currentStep > 0 ? (
                  <Button variant="outline" className="h-10 rounded-xl" onClick={onBack}>
                    <ArrowRight className="ml-2 size-4" />
                    السابق
                  </Button>
                ) : <span />}
                <Button className="h-10 rounded-xl bg-teal-700 px-5 hover:bg-teal-800" onClick={onNext}>
                  {currentStep === 2 ? 'عرض التوجيه المبدئي' : 'التالي'}
                  <ArrowLeft className="mr-2 size-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="rounded-2xl border border-teal-100 bg-teal-50/70 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                      <Brain className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm text-slate-500">التخصص الأنسب المقترح</p>
                      <h2 className="mt-1 text-lg font-bold text-slate-900">{recommendation}</h2>
                    </div>
                  </div>
                  <Badge className="bg-white text-teal-800 hover:bg-white">ملاءمة مبدئية</Badge>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-white px-3 py-1.5">صفة المسترشد: {role}</span>
                  <span className="rounded-full bg-white px-3 py-1.5">{issue}</span>
                  <span className="rounded-full bg-white px-3 py-1.5">الاستعجال: {urgency}</span>
                </div>
                {note.trim() && (
                  <div className="mt-3 rounded-xl bg-white/80 p-3 text-sm leading-6 text-slate-600">
                    <span className="font-semibold text-slate-800">ملاحظتك:</span> {note}
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-900">خطوات داعمة يمكنك البدء بها</h3>
                <div className="mt-3 space-y-3">
                  {tips.map((tip, index) => (
                    <div key={tip} className="flex gap-3 rounded-xl border border-slate-100 p-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700">{index + 1}</span>
                      <p className="text-sm leading-6 text-slate-600">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                <strong>تنبيه مهني:</strong> هذا التوجيه أولي للمساندة وتحديد نقطة البداية، ولا يُعد تشخيصاً ولا يغني عن جلسة إرشادية متخصصة.
              </div>
              <div className="flex flex-wrap gap-3">
                <Button className="h-11 rounded-xl bg-teal-700 px-5 hover:bg-teal-800" onClick={onBook}>
                  انتقل للمختصين والحجز
                  <ArrowLeft className="mr-2 size-4" />
                </Button>
                <Button variant="outline" className="h-11 rounded-xl" onClick={onReset}>إعادة الإجابة</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <p className="mt-5 text-center text-xs leading-6 text-slate-400">
        إجاباتك في هذا النموذج التجريبي تبقى ضمن حالة الصفحة الحالية.
      </p>
    </div>
  )
}

function SpecialistsScreen({
  people,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  onBook,
}: {
  people: Specialist[]
  filter: string
  onFilterChange: (value: string) => void
  search: string
  onSearchChange: (value: string) => void
  onBook: (person: Specialist) => void
}) {
  return (
    <div>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <Badge variant="secondary" className="bg-teal-100 text-teal-800 hover:bg-teal-100">خبرة قريبة منك</Badge>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">اختر المختص المناسب</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">
            نخبة افتراضية من المختصين في الإرشاد النفسي والأسري والتربوي لمساعدتك في خطوتك التالية.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="ابحث عن مختص..."
              aria-label="البحث عن مختص"
              className="h-10 w-full rounded-xl border-slate-200 bg-white pr-3 sm:w-48"
            />
          </div>
          <label htmlFor="specialty-filter" className="text-sm font-medium text-slate-600">التخصص</label>
          <Select value={filter} onValueChange={(value) => onFilterChange(value ?? 'الكل')}>
            <SelectTrigger id="specialty-filter" className="w-52 rounded-xl border-slate-200 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['الكل', 'علم النفس', 'علم الاجتماع', 'علم اجتماع التربية', 'مستشار توجيه'].map((value) => (
                <SelectItem key={value} value={value}>{value}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {people.map((person) => (
          <Card key={person.id} className="rounded-2xl border-slate-200 bg-white shadow-sm transition hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className={`flex size-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${person.color}`}>
                  {person.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-slate-900">{person.name}</h2>
                      <p className="mt-1 text-sm text-slate-500">{person.title}</p>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                      <Star className="size-4 fill-amber-400 text-amber-400" /> {person.rating}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-teal-50 text-teal-800 hover:bg-teal-50">{person.specialization}</Badge>
                    <Badge variant="outline" className="border-slate-200 text-slate-600">{person.experience}</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-5 rounded-xl bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Clock3 className="size-4 text-teal-700" />
                  الأوقات المتاحة هذا الأسبوع
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {person.times.map((time) => (
                    <span key={time} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600">{time}</span>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">جلسات آمنة بسرية واحترام</p>
                <Button className="h-10 rounded-xl bg-teal-700 px-4 hover:bg-teal-800" onClick={() => onBook(person)}>
                  احجز جلسة
                  <CalendarDays className="mr-2 size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {people.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 md:col-span-2">
            لا يوجد مختصون ضمن هذا التخصص حالياً.
          </div>
        )}
      </div>
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal-700" />
        <p>جميع الأسماء والمواعيد في هذا النموذج تجريبية، ولا تمثل خدمات حجز فعلية.</p>
      </div>
    </div>
  )
}

function BookingDialog({
  open,
  onOpenChange,
  person,
  day,
  time,
  type,
  paymentMethod,
  paymentReference,
  confirmed,
  onDayChange,
  onTimeChange,
  onTypeChange,
  onPaymentMethodChange,
  onPaymentReferenceChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  person: Specialist | null
  day: string
  time: string
  type: string
  paymentMethod: string
  paymentReference: string
  confirmed: boolean
  onDayChange: (day: string) => void
  onTimeChange: (time: string) => void
  onTypeChange: (type: string) => void
  onPaymentMethodChange: (method: string) => void
  onPaymentReferenceChange: (reference: string) => void
  onConfirm: () => void
}) {
  const days = ['الأحد 15 ديسمبر', 'الاثنين 16 ديسمبر', 'الثلاثاء 17 ديسمبر']
  const paymentMethods = [
    'البطاقة الذهبية / CIB',
    'تحويل بريدي موب / حساب',
    'جلسة استكشافية مجانية',
  ]
  const isFree = paymentMethod === 'جلسة استكشافية مجانية'
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-2xl border-slate-200 p-0 sm:max-w-lg">
        {confirmed ? (
          <div className="p-6 sm:p-8">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="size-7" />
            </div>
            <DialogHeader className="mt-4 text-center">
              <DialogTitle className="text-xl font-bold text-slate-900">تم تأكيد حجزك التجريبي</DialogTitle>
              <DialogDescription className="mt-2 leading-6">
                {person?.name} — {day}، الساعة {time} ({type})
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">طريقة الدفع</span>
                <span className="font-medium text-slate-800">{paymentMethod}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-slate-500">المبلغ</span>
                <span className="font-bold text-teal-800">{isFree ? 'مجاني' : '1,500 د.ج'}</span>
              </div>
              {!isFree && paymentReference.trim() && (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-slate-500">المرجع التجريبي</span>
                  <span className="font-medium text-slate-800">{paymentReference}</span>
                </div>
              )}
            </div>
            <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 p-4">
              <p className="text-sm font-semibold text-slate-800">رابط الجلسة الافتراضي</p>
              <a href={sessionLink} target="_blank" rel="noreferrer" className="mt-2 block break-all text-sm text-teal-800 underline underline-offset-2">
                {sessionLink}
              </a>
            </div>
            <p className="mt-4 text-center text-xs leading-5 text-slate-500">هذا تأكيد توضيحي في النموذج الأولي فقط، ولا يُنشئ موعداً حقيقياً.</p>
            <Button className="mt-5 h-11 w-full rounded-xl bg-teal-700 hover:bg-teal-800" onClick={() => onOpenChange(false)}>حسناً</Button>
          </div>
        ) : (
          <>
            <DialogHeader className="border-b border-slate-100 p-6 pb-4">
              <DialogTitle className="text-xl font-bold text-slate-900">احجز جلستك</DialogTitle>
              <DialogDescription>اختر الموعد ونوع الجلسة مع {person?.name ?? 'المختص'}.</DialogDescription>
            </DialogHeader>
            <div className="space-y-5 p-6 pt-4">
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">اليوم المناسب</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {days.map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => onDayChange(item)}
                      className={`rounded-xl border px-3 py-3 text-xs font-medium transition ${day === item ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">الساعة المتاحة</p>
                <div className="flex flex-wrap gap-2">
                  {(person?.times ?? []).map((item) => (
                    <button type="button" key={item} onClick={() => onTimeChange(item)} className={`rounded-lg border px-4 py-2 text-sm transition ${time === item ? 'border-teal-600 bg-teal-700 text-white' : 'border-slate-200 text-slate-600 hover:border-teal-300'}`}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">نوع الجلسة</p>
                <RadioGroup value={type} onValueChange={(value) => onTypeChange(value ?? 'فردية')} className="grid gap-2 sm:grid-cols-3">
                  {['فردية', 'أسرية', 'إرشاد تربوي'].map((item) => (
                    <label key={item} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm ${type === item ? 'border-teal-500 bg-teal-50' : 'border-slate-200'}`}>
                      <RadioGroupItem value={item} />
                      {item}
                    </label>
                  ))}
                </RadioGroup>
              </div>
              <div className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">آلية الدفع وتأكيد الجلسة</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">محاكاة لتجربة MVP فقط، دون تنفيذ أي عملية مالية.</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 bg-white text-teal-800">
                    {isFree ? '0 د.ج' : '1,500 د.ج'}
                  </Badge>
                </div>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) => onPaymentMethodChange(value ?? paymentMethods[0])}
                  className="mt-4 gap-2"
                >
                  {paymentMethods.map((method) => (
                    <label key={method} className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white p-3 text-sm transition ${paymentMethod === method ? 'border-teal-500 ring-1 ring-teal-200' : 'border-slate-200'}`}>
                      <RadioGroupItem value={method} />
                      <span className="font-medium text-slate-700">{method}</span>
                      {method === 'جلسة استكشافية مجانية' && (
                        <Badge variant="secondary" className="mr-auto bg-emerald-50 text-emerald-700">مجانية</Badge>
                      )}
                    </label>
                  ))}
                </RadioGroup>
                {!isFree && (
                  <div className="mt-3">
                    <label htmlFor="payment-reference" className="mb-1.5 block text-xs font-medium text-slate-700">
                      رقم مرجعي / إيصال تجريبي (اختياري)
                    </label>
                    <Input
                      id="payment-reference"
                      value={paymentReference}
                      onChange={(event) => onPaymentReferenceChange(event.target.value)}
                      placeholder="مثال: DEMO-001"
                      className="h-10 rounded-xl border-slate-200 bg-white"
                    />
                    <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
                      لا تدخل رقم بطاقة أو بيانات مالية حقيقية؛ هذه الخانة للعرض التجريبي فقط.
                    </p>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter className="border-t border-slate-100 bg-slate-50 p-4 sm:justify-between">
              <Button variant="outline" className="h-10 rounded-xl" onClick={() => onOpenChange(false)}>إلغاء</Button>
              <Button className="h-10 rounded-xl bg-teal-700 px-5 hover:bg-teal-800" disabled={!time || !person} onClick={onConfirm}>
                {isFree ? 'تأكيد الجلسة المجانية' : 'تأكيد الحجز التجريبي'}
                <CheckCircle2 className="mr-2 size-4" />
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function DashboardScreen({
  role,
  appointments,
  completedTasks,
  userTasks,
  onToggleTask,
  onBook,
  onJoin,
  selectedCase,
  onSelectCase,
  privateNotes,
  onPrivateNotesChange,
  savedNotes,
  onSaveNotes,
  recommendation,
  onRecommendationChange,
  recommendationSent,
  onSendRecommendation,
}: {
  role: Role
  appointments: Appointment[]
  completedTasks: string[]
  userTasks: string[]
  onToggleTask: (task: string) => void
  onBook: () => void
  onJoin: () => void
  selectedCase: string
  onSelectCase: (caseName: string) => void
  privateNotes: string
  onPrivateNotesChange: (value: string) => void
  savedNotes: string
  onSaveNotes: () => void
  recommendation: string
  onRecommendationChange: (value: string) => void
  recommendationSent: boolean
  onSendRecommendation: () => void
}) {
  const isSpecialist = role === 'مختص'
  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="secondary" className="bg-teal-100 text-teal-800 hover:bg-teal-100">مساحة شخصية</Badge>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">لوحة المتابعة</h1>
          <p className="mt-2 text-sm text-slate-500">
            {isSpecialist ? 'تابع الحالات المسندة إليك وسجّل ملاحظاتك المهنية.' : 'خطوات صغيرة ومتواصلة تصنع فرقاً كبيراً.'}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <UserRound className="size-4 text-teal-700" />
          <span className="text-slate-500">العرض الحالي:</span>
          <span className="font-semibold text-slate-800">{role}</span>
        </div>
      </div>

      {isSpecialist ? (
        <SpecialistDashboard
          selectedCase={selectedCase}
          onSelectCase={onSelectCase}
          privateNotes={privateNotes}
          onPrivateNotesChange={onPrivateNotesChange}
          savedNotes={savedNotes}
          onSaveNotes={onSaveNotes}
          recommendation={recommendation}
          onRecommendationChange={onRecommendationChange}
          recommendationSent={recommendationSent}
          onSendRecommendation={onSendRecommendation}
        />
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-5">
            {appointments.length > 0 ? appointments.map((appointment, index) => (
              <Card key={appointment.id} className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
                <div className="bg-gradient-to-l from-teal-800 to-emerald-700 p-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-teal-100">{index === 0 ? 'موعدك القادم' : 'موعد محجوز'}</p>
                      <h2 className="mt-1 text-xl font-bold">{appointment.sessionType}</h2>
                    </div>
                    <span className="flex size-11 items-center justify-center rounded-xl bg-white/15"><CalendarDays className="size-5" /></span>
                  </div>
                </div>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`flex size-11 items-center justify-center rounded-xl text-sm font-bold ${appointment.specialist.color}`}>{appointment.specialist.initials}</span>
                      <div>
                        <p className="font-semibold text-slate-900">{appointment.specialist.name}</p>
                        <p className="text-xs text-slate-500">{appointment.specialist.title}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className={appointment.paymentStatus === 'مجاني' ? 'bg-emerald-50 text-emerald-700' : 'bg-teal-50 text-teal-800'}>
                      {appointment.paymentStatus}
                    </Badge>
                  </div>
                  <div className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs sm:text-sm">
                    <div className="flex items-center gap-2 text-slate-600"><CalendarDays className="size-4 shrink-0 text-teal-700" /> {appointment.day}</div>
                    <div className="flex items-center gap-2 text-slate-600"><Clock3 className="size-4 shrink-0 text-teal-700" /> {appointment.time}</div>
                    <div className="col-span-2 flex items-center justify-between gap-2 text-slate-600">
                      <span>{appointment.paymentMethod}</span>
                      <strong>{appointment.price === 0 ? 'مجاني' : `${appointment.price.toLocaleString('ar-DZ')} د.ج`}</strong>
                    </div>
                  </div>
                  <Button className="h-11 w-full rounded-xl bg-teal-700 hover:bg-teal-800" onClick={onJoin}>
                    <Video className="ml-2 size-4" />
                    انضم للجلسة الآن
                  </Button>
                </CardContent>
              </Card>
            )) : (
              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-slate-600">لا توجد مواعيد محجوزة بعد.</p>
                  <Button className="mt-4 rounded-xl bg-teal-700 hover:bg-teal-800" onClick={onBook}>استكشف المختصين</Button>
                </CardContent>
              </Card>
            )}
            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-bold text-slate-900">
                  <ShieldCheck className="size-5 text-teal-700" /> مساحة آمنة وخاصة
                </CardTitle>
                <CardDescription>يمكنك مشاركة ما يناسبك فقط، وبالوتيرة التي تريحك.</CardDescription>
              </CardHeader>
              <CardContent className="pb-5">
                <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                  <CheckCircle2 className="size-5 shrink-0" />
                  <p>توصياتك ومهامك محفوظة محلياً في هذه المعاينة.</p>
                </div>
              </CardContent>
            </Card>
          </div>
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <CheckCircle2 className="size-5 text-teal-700" />
                    خطة العمل والتوصيات العملية
                  </CardTitle>
                  <CardDescription className="mt-2">أنجز ما تستطيع، وعدّل خطتك لتناسب يومك.</CardDescription>
                </div>
                <Badge variant="secondary" className="bg-teal-50 text-teal-800">{completedTasks.length}/{userTasks.length}</Badge>
              </div>
              <Progress value={(completedTasks.length / userTasks.length) * 100} className="mt-4 h-2 bg-slate-100 [&_[data-slot=progress-indicator]]:bg-teal-600" />
            </CardHeader>
            <CardContent className="space-y-3 p-5">
              {userTasks.map((task) => {
                const checked = completedTasks.includes(task)
                return (
                  <label key={task} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${checked ? 'border-teal-100 bg-teal-50/60' : 'border-slate-100 hover:border-slate-200'}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleTask(task)}
                      className="mt-0.5 size-4 accent-teal-700"
                    />
                    <span className={`text-sm leading-6 ${checked ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task}</span>
                  </label>
                )
              })}
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-4 text-sm leading-6 text-slate-500">
                <span className="font-semibold text-slate-700">تذكّر:</span> التقدم لا يحتاج إلى الكمال. خطوة بسيطة قابلة للاستمرار أفضل من خطة كبيرة يصعب تطبيقها.
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function SpecialistDashboard({
  selectedCase,
  onSelectCase,
  privateNotes,
  onPrivateNotesChange,
  savedNotes,
  onSaveNotes,
  recommendation,
  onRecommendationChange,
  recommendationSent,
  onSendRecommendation,
}: {
  selectedCase: string
  onSelectCase: (caseName: string) => void
  privateNotes: string
  onPrivateNotesChange: (value: string) => void
  savedNotes: string
  onSaveNotes: () => void
  recommendation: string
  onRecommendationChange: (value: string) => void
  recommendationSent: boolean
  onSendRecommendation: () => void
}) {
  const cases = [
    { name: 'ليان ب.', issue: 'قلق من الاختبارات', time: 'اليوم، 10:00' },
    { name: 'يوسف ع.', issue: 'تواصل أسري', time: 'اليوم، 13:30' },
    { name: 'مريم ك.', issue: 'صعوبات اندماج مدرسي', time: 'غداً، 09:00' },
  ]
  const active = cases.find((item) => item.name === selectedCase) ?? cases[0]

  return (
    <div className="mt-8">
      <Tabs defaultValue="cases" className="gap-5">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:w-fit">
          <TabsTrigger value="cases" className="h-10 rounded-lg px-4">الحالات المسندة</TabsTrigger>
          <TabsTrigger value="profile" className="h-10 rounded-lg px-4">ملف الحالة المفتوح</TabsTrigger>
        </TabsList>
        <TabsContent value="cases">
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="font-bold text-slate-900">الحالات المسندة إليك</CardTitle>
              <CardDescription>اختر حالة لفتح ملف المتابعة والعمل على توصياتها.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pb-5">
              {cases.map((item) => (
                <button type="button" key={item.name} onClick={() => onSelectCase(item.name)} className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-right transition ${selectedCase === item.name ? 'border-teal-300 bg-teal-50/70' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700">{item.name.slice(0, 1)}</span>
                    <div>
                      <p className="font-semibold text-slate-900">حالة {item.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.issue}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{item.time}</span>
                    <Badge variant="secondary" className="bg-amber-50 text-amber-800 hover:bg-amber-50">قيد المتابعة</Badge>
                    <ChevronDown className="size-4" />
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="profile">
          <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="space-y-5">
              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="font-bold text-slate-900">ملف الحالة</CardTitle>
                  <CardDescription>معلومات موجزة تساعد على تهيئة الجلسة.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pb-5 text-sm">
                  <div className="flex justify-between rounded-lg bg-slate-50 p-3"><span className="text-slate-500">المسترشد</span><strong>{active.name}</strong></div>
                  <div className="flex justify-between rounded-lg bg-slate-50 p-3"><span className="text-slate-500">موضوع الطلب</span><strong>{active.issue}</strong></div>
                  <div className="flex justify-between rounded-lg bg-slate-50 p-3"><span className="text-slate-500">موعد المتابعة</span><strong>{active.time}</strong></div>
                  <div className="rounded-lg border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                    حافظ على سرية بيانات الحالة، ودوّن المعلومات الضرورية للعمل المهني فقط.
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-bold text-slate-900">
                    <MessageCircle className="size-5 text-teal-700" /> إرسال توصية جديدة للمسترشد
                  </CardTitle>
                  <CardDescription>اكتب خطوة عملية واضحة يمكن للمسترشد تجربتها.</CardDescription>
                </CardHeader>
                <CardContent className="pb-5">
                  <Textarea
                    value={recommendation}
                    onChange={(event) => onRecommendationChange(event.target.value)}
                    placeholder="مثال: خصصوا وقتاً قصيراً للحوار حول ما سار جيداً اليوم..."
                    className="min-h-28 rounded-xl border-slate-200"
                  />
                  <div className="mt-3 flex items-center justify-between gap-2">
                    {recommendationSent && <span className="text-xs font-medium text-emerald-700">تم إرسال التوصية في هذه المعاينة.</span>}
                    <Button className="mr-auto h-10 rounded-xl bg-teal-700 px-4 hover:bg-teal-800" disabled={!recommendation.trim()} onClick={onSendRecommendation}>
                      إرسال التوصية
                      <ArrowLeft className="mr-2 size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-bold text-slate-900">
                  <NotebookPen className="size-5 text-teal-700" />
                  ملاحظات المختص السرية
                </CardTitle>
                <CardDescription>هذه الملاحظات محفوظة في الحالة المحلية للواجهة فقط.</CardDescription>
              </CardHeader>
              <CardContent className="pb-5">
                <Textarea
                  value={privateNotes}
                  onChange={(event) => onPrivateNotesChange(event.target.value)}
                  placeholder="دوّن ملاحظاتك المهنية الخاصة بهذه الحالة..."
                  className="min-h-64 rounded-xl border-slate-200"
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    {savedNotes === privateNotes && savedNotes ? 'آخر التغييرات محفوظة محلياً.' : 'تذكّر حفظ التغييرات بعد الكتابة.'}
                  </p>
                  <Button className="h-10 rounded-xl bg-teal-700 px-5 hover:bg-teal-800" onClick={onSaveNotes}>
                    حفظ الملاحظات
                    <Check className="mr-2 size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default App
