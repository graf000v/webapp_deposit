"use client";
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  CreditCard,
  RefreshCw,
  History,
  Settings,
  Send,
  Wallet,
  ChevronRight,
  Globe,
  QrCode,
  Copy,
  Check,
  Plus,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

// ---------------------------------------------
// banka — Modern Web Wallet
// Deposit & Withdraw (Crypto + Fiat) + Standard wallet features
// Single-file demo UI. Replace mock data & handlers with real logic.
// ---------------------------------------------

const currencies = [
  { code: "BTC", name: "Bitcoin", type: "crypto" },
  { code: "ETH", name: "Ethereum", type: "crypto" },
  { code: "USDT", name: "Tether", type: "crypto" },
  { code: "EUR", name: "Euro", type: "fiat" },
  { code: "USD", name: "US Dollar", type: "fiat" },
];

const mockPortfolio = [
  { name: "BTC", value: 48_000 },
  { name: "ETH", value: 22_500 },
  { name: "USDT", value: 12_300 },
  { name: "EUR", value: 5_000 },
  { name: "USD", value: 3_400 },
];

const txs = [
  {
    id: "TX-8F12",
    kind: "deposit",
    asset: "BTC",
    amount: 0.12,
    fiat: "€6,950",
    status: "completed",
    time: "2025-09-19 14:22",
  },
  {
    id: "TX-2AA1",
    kind: "withdraw",
    asset: "EUR",
    amount: 1200,
    fiat: "€1,200",
    status: "pending",
    time: "2025-09-21 10:06",
  },
  {
    id: "TX-5CD4",
    kind: "send",
    asset: "ETH",
    amount: 1.8,
    fiat: "€5,040",
    status: "completed",
    time: "2025-09-24 19:41",
  },
  {
    id: "TX-7B31",
    kind: "exchange",
    asset: "USDT→EUR",
    amount: 2000,
    fiat: "€1,870",
    status: "completed",
    time: "2025-09-25 08:15",
  },
];

const COLORS = ["#121826", "#1F2937", "#334155", "#475569", "#64748B"]; // neutral palette for subtle chart

function SectionTitle({ icon: Icon, children, right }: { icon?: any; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {Icon && (
          <div className="p-2 rounded-xl bg-muted"><Icon size={18} /></div>
        )}
        <h3 className="text-lg font-semibold tracking-tight">{children}</h3>
      </div>
      {right}
    </div>
  );
}

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground font-medium">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
        {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}

function QuickAction({ icon: Icon, label, onClick }: any) {
  return (
    <Button variant="secondary" className="rounded-2xl h-12 gap-2 px-4" onClick={onClick}>
      <Icon size={18} />
      {label}
    </Button>
  );
}

function QRBox({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="border rounded-2xl p-4 flex flex-col items-center gap-3">
      <div className="rounded-xl bg-muted w-40 h-40 grid place-content-center">
        <QrCode className="w-28 h-28" />
      </div>
      <div className="w-full flex items-center gap-2">
        <Input readOnly value={address} className="font-mono text-xs" />
        <Button
          variant="outline"
          className="rounded-xl"
          onClick={() => {
            navigator.clipboard.writeText(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </Button>
      </div>
    </div>
  );
}

function Row({ left, right, subtle }: any) {
  return (
    <div className={cn("flex items-center justify-between py-2", subtle && "text-muted-foreground text-sm")}>{left}<div className="font-medium">{right}</div></div>
  );
}

export default function BankaApp() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currency, setCurrency] = useState("BTC");
  const [isBusiness, setIsBusiness] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const total = useMemo(() => mockPortfolio.reduce((a, b) => a + b.value, 0), []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Top bar */}
      <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setSidebarOpen((s) => !s)}>
                <ChevronRight className={cn("transition-transform", sidebarOpen ? "rotate-180" : "rotate-0")} />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 grid place-content-center">
                  <Wallet className="w-5 h-5 text-primary" />
                </div>
                <span className="font-semibold tracking-tight text-xl">BANKA</span>
                <Badge variant="outline" className="rounded-xl">Web Wallet</Badge>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Switch id="biz" checked={isBusiness} onCheckedChange={setIsBusiness} />
              <Label htmlFor="biz" className="text-sm text-muted-foreground">Business mode</Label>
              <Button className="rounded-2xl"><Plus className="mr-2 h-4 w-4"/>New</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Layout */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="col-span-12 md:col-span-3 lg:col-span-2"
            >
              <Card className="rounded-2xl">
                <CardContent className="p-3">
                  <nav className="flex flex-col gap-1">
                    {[
                      { icon: LayoutDashboard, label: "Дашборд" },
                      { icon: ArrowDownToLine, label: "Депозит" },
                      { icon: ArrowUpFromLine, label: "Вывод" },
                      { icon: RefreshCw, label: "Обмен" },
                      { icon: CreditCard, label: "Карты" },
                      { icon: Send, label: "Переводы" },
                      { icon: History, label: "История" },
                      { icon: Settings, label: "Настройки" },
                    ].map((item, i) => (
                      <Button key={i} variant={i === 0 ? "secondary" : "ghost"} className="justify-start gap-2 rounded-xl">
                        <item.icon size={18} /> {item.label}
                      </Button>
                    ))}
                  </nav>
                </CardContent>
              </Card>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main content */}
        <div className={cn("col-span-12", sidebarOpen ? "md:col-span-9 lg:col-span-10" : "col-span-12")}>          
          {/* Summary row */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatTile label="Общий баланс" value={`€${Intl.NumberFormat().format(total)}`} sub="Фиат по курсу EUR" />
            <StatTile label="Активы" value={String(mockPortfolio.length)} sub="Крипто + фиат" />
            <StatTile label="Ожидает" value="€1,200" sub="1 транзакция" />
            <StatTile label="Режим" value={isBusiness ? "Business" : "Personal"} />
          </div>

          {/* Actions & Portfolio */}
          <div className="grid lg:grid-cols-3 gap-6 mt-6">
            <Card className="rounded-2xl lg:col-span-2">
              <CardHeader className="pb-2">
                <SectionTitle icon={LayoutDashboard} right={
                  <div className="flex gap-2">
                    <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
                      <DialogTrigger asChild>
                        <Button className="rounded-2xl"><ArrowDownToLine className="mr-2 h-4 w-4"/>Депозит</Button>
                      </DialogTrigger>
                      <DepositDialog onDone={() => setDepositOpen(false)} />
                    </Dialog>
                    <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="rounded-2xl"><ArrowUpFromLine className="mr-2 h-4 w-4"/>Вывод</Button>
                      </DialogTrigger>
                      <WithdrawDialog onDone={() => setWithdrawOpen(false)} />
                    </Dialog>
                  </div>
                }>
                  Балансы и быстрые действия
                </SectionTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Wallet card */}
                  <div className="border rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 grid place-content-center"><Globe className="w-4 h-4 text-primary"/></div>
                        <div>
                          <div className="text-sm text-muted-foreground">Основной кошелёк</div>
                          <div className="font-semibold">{currency}</div>
                        </div>
                      </div>
                      <Select value={currency} onValueChange={setCurrency}>
                        <SelectTrigger className="w-28 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((c) => (
                            <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="mt-4 grid gap-2">
                      <Row subtle left={<span>Баланс</span>} right={currency === "BTC" ? "0.5231 BTC" : currency === "ETH" ? "8.12 ETH" : currency === "USDT" ? "3,420 USDT" : currency === "EUR" ? "€5,000" : "$3,400"} />
                      <Row subtle left={<span>Эквивалент (EUR)</span>} right={"≈ €" + (currency === "BTC" ? "30,300" : currency === "ETH" ? "15,100" : currency === "USDT" ? "3,420" : currency === "EUR" ? "5,000" : "3,200")} />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <QuickAction icon={ArrowDownToLine} label="Депозит" onClick={() => setDepositOpen(true)} />
                      <QuickAction icon={ArrowUpFromLine} label="Вывод" onClick={() => setWithdrawOpen(true)} />
                      <QuickAction icon={Send} label="Отправить" onClick={() => {}} />
                      <QuickAction icon={RefreshCw} label="Обмен" onClick={() => {}} />
                    </div>
                  </div>

                  {/* Portfolio donut */}
                  <div className="border rounded-2xl p-4">
                    <SectionTitle icon={Wallet}>Портфель</SectionTitle>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={mockPortfolio} dataKey="value" nameKey="name" outerRadius={80} innerRadius={55}>
                            {mockPortfolio.map((_, idx) => (
                              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v: any) => `€${Intl.NumberFormat().format(v as number)}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                      {mockPortfolio.map((a, i) => (
                        <div key={a.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="inline-block w-3 h-3 rounded" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                            <span className="text-muted-foreground">{a.name}</span>
                          </div>
                          <span className="font-medium">€{Intl.NumberFormat().format(a.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transfer widget */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-2">
                <SectionTitle icon={Send}>Быстрый перевод</SectionTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <Label>Получатель</Label>
                    <Input placeholder="@username, email, IBAN, адрес" className="rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Сумма</Label>
                      <Input placeholder="0.00" className="rounded-xl" />
                    </div>
                    <div>
                      <Label>Валюта</Label>
                      <Select defaultValue="USDT">
                        <SelectTrigger className="rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((c) => (
                            <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">Комиссия: динамическая • ETA: ~10 мин</div>
                    <Button className="rounded-2xl">Отправить</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Transactions */}
          <Card className="rounded-2xl mt-6">
            <CardHeader className="pb-2">
              <SectionTitle icon={History} right={<Button variant="ghost" className="rounded-xl">Все операции</Button>}>
                Последние операции
              </SectionTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-2xl border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3 font-medium">ID</th>
                      <th className="text-left p-3 font-medium">Тип</th>
                      <th className="text-left p-3 font-medium">Актив</th>
                      <th className="text-right p-3 font-medium">Сумма</th>
                      <th className="text-right p-3 font-medium">Фиат</th>
                      <th className="text-right p-3 font-medium">Статус</th>
                      <th className="text-right p-3 font-medium">Время</th>
                    </tr>
                  </thead>
                  <tbody>
                    {txs.map((t, i) => (
                      <tr key={t.id} className={cn("border-t", i % 2 === 0 && "bg-muted/20")}>                       
                        <td className="p-3 font-mono text-xs">{t.id}</td>
                        <td className="p-3 capitalize">{t.kind}</td>
                        <td className="p-3">{t.asset}</td>
                        <td className="p-3 text-right">{t.amount}</td>
                        <td className="p-3 text-right">{t.fiat}</td>
                        <td className="p-3 text-right">{t.status === "completed" ? <Badge className="rounded-xl">Завершено</Badge> : <Badge variant="outline" className="rounded-xl">В обработке</Badge>}</td>
                        <td className="p-3 text-right text-muted-foreground">{t.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <footer className="border-t mt-8">
        <div className="max-w-7xl mx-auto px-4 py-6 text-xs text-muted-foreground flex items-center justify-between">
          <div>© 2025 BANKA</div>
          <div className="flex items-center gap-2"><Globe className="w-3 h-3"/> EU • GDPR-ready • PSD2-friendly</div>
        </div>
      </footer>
    </div>
  );
}

function DepositDialog({ onDone }: { onDone: () => void }) {
  const [tab, setTab] = useState("crypto");
  return (
    <DialogContent className="sm:max-w-2xl rounded-2xl">
      <DialogHeader>
        <DialogTitle>Депозит</DialogTitle>
        <DialogDescription>Пополнение баланса криптовалютой или фиатом</DialogDescription>
      </DialogHeader>
      <Tabs value={tab} onValueChange={setTab} className="mt-2">
        <TabsList className="rounded-xl">
          <TabsTrigger value="crypto" className="rounded-xl">Крипто</TabsTrigger>
          <TabsTrigger value="fiat" className="rounded-xl">Фиат</TabsTrigger>
        </TabsList>
        <TabsContent value="crypto">
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label>Сеть</Label>
                <Select defaultValue="BTC">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC">Bitcoin</SelectItem>
                    <SelectItem value="ETH">Ethereum</SelectItem>
                    <SelectItem value="TRX">TRON</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Актив</Label>
                <Select defaultValue="BTC">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC">BTC</SelectItem>
                    <SelectItem value="ETH">ETH</SelectItem>
                    <SelectItem value="USDT">USDT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Минимальный депозит</Label>
                <div className="text-sm text-muted-foreground">0.0005 BTC</div>
              </div>
            </div>
            <div>
              <QRBox address="bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="fiat">
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label>Способ</Label>
                <Select defaultValue="SEPA">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SEPA">Банковский перевод (SEPA)</SelectItem>
                    <SelectItem value="CARD">Банковская карта</SelectItem>
                    <SelectItem value="SWIFT">SWIFT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Валюта</Label>
                <Select defaultValue="EUR">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-muted-foreground">Комиссия 0% для SEPA • Зачисление 0–1 раб. дня</div>
            </div>
            <div className="border rounded-2xl p-4">
              <div className="space-y-2 text-sm">
                <Row subtle left={<span>Получатель</span>} right="BANKA LTD" />
                <Row subtle left={<span>IBAN</span>} right="DE89 3704 0044 0532 0130 00" />
                <Row subtle left={<span>BIC</span>} right="COBADEFFXXX" />
                <Row subtle left={<span>Назначение</span>} right="DEP-123456 (ВАШ ID)" />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <DialogFooter>
        <Button className="rounded-2xl" onClick={onDone}>Готово</Button>
      </DialogFooter>
    </DialogContent>
  );
}

function WithdrawDialog({ onDone }: { onDone: () => void }) {
  const [tab, setTab] = useState("crypto");
  return (
    <DialogContent className="sm:max-w-2xl rounded-2xl">
      <DialogHeader>
        <DialogTitle>Вывод</DialogTitle>
        <DialogDescription>Вывод средств на крипто адрес или банковский счёт</DialogDescription>
      </DialogHeader>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="rounded-xl mt-2">
          <TabsTrigger value="crypto" className="rounded-xl">Крипто</TabsTrigger>
          <TabsTrigger value="fiat" className="rounded-xl">Фиат</TabsTrigger>
        </TabsList>
        <TabsContent value="crypto">
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label>Актив</Label>
                <Select defaultValue="BTC">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC">BTC</SelectItem>
                    <SelectItem value="ETH">ETH</SelectItem>
                    <SelectItem value="USDT">USDT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Сеть</Label>
                <Select defaultValue="BTC">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC">Bitcoin</SelectItem>
                    <SelectItem value="ETH">Ethereum</SelectItem>
                    <SelectItem value="TRX">TRON</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Адрес</Label>
                <Input placeholder="Вставьте адрес получателя" className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Сумма</Label>
                  <Input placeholder="0.00" className="rounded-xl" />
                </div>
                <div>
                  <Label>Комиссия</Label>
                  <Input readOnly value="Авто" className="rounded-xl" />
                </div>
              </div>
            </div>
            <div className="border rounded-2xl p-4 text-sm space-y-2">
              <div className="text-muted-foreground">Итого к получению:</div>
              <div className="text-2xl font-semibold">0.1195 BTC</div>
              <div className="text-xs text-muted-foreground">ETA: ~10–30 мин в зависимости от сети</div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="fiat">
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label>Счёт получателя (IBAN)</Label>
                <Input placeholder="DE.." className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Имя получателя</Label>
                  <Input placeholder="Имя и фамилия" className="rounded-xl" />
                </div>
                <div>
                  <Label>BIC</Label>
                  <Input placeholder="BIC" className="rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Сумма</Label>
                  <Input placeholder="0.00" className="rounded-xl" />
                </div>
                <div>
                  <Label>Валюта</Label>
                  <Select defaultValue="EUR">
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">SEPA: 0–1 раб. дня • Комиссия €1</div>
            </div>
            <div className="border rounded-2xl p-4 text-sm space-y-2">
              <div className="text-muted-foreground">Итого к списанию:</div>
              <div className="text-2xl font-semibold">€1,201</div>
              <div className="text-xs text-muted-foreground">Включая комиссию €1</div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <DialogFooter>
        <Button className="rounded-2xl" onClick={onDone}>Продолжить</Button>
      </DialogFooter>
    </DialogContent>
  );
}

