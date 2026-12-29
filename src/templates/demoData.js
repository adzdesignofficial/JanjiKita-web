/**
 * Demo invitation data used by the Phase 2 template previews.
 * Every template receives data in exactly this shape, so switching
 * templates later never loses the couple's information.
 */
export const demoInvitation = {
  couple: {
    bride: {
      fullName: "Aisyah Putri Maharani",
      nickname: "Aisyah",
      parents: "Putri kedua dari Bapak H. Mahfud dan Ibu Hj. Sari",
      initials: "A",
    },
    groom: {
      fullName: "Ahmad Rizky Pratama",
      nickname: "Ahmad",
      parents: "Putra pertama dari Bapak Bambang dan Ibu Rina",
      initials: "A",
    },
    coverGradient: "linear-gradient(160deg, #dcefe4 0%, #f3e7cf 55%, #176a4e 130%)",
  },
  events: [
    {
      id: "akad",
      title: "Akad Nikah",
      dateISO: "2027-12-12T09:00:00+07:00",
      timeLabel: "09.00 – 11.00 WIB",
      venue: "Masjid Agung Al-Azhar",
      address: "Jl. Sisingamangaraja No. 1, Jakarta Selatan",
      description: "Prosesi ijab kabul dan doa bersama keluarga besar.",
      mapsQuery: "Masjid Agung Al-Azhar Jakarta",
    },
    {
      id: "resepsi",
      title: "Resepsi",
      dateISO: "2027-12-12T13:00:00+07:00",
      timeLabel: "13.00 – 15.00 WIB",
      venue: "Gedung Balai Sudirman",
      address: "Jl. Jend. Sudirman Kav. 60, Jakarta Selatan",
      description: "Ramah tamah dan foto bersama kedua mempelai.",
      mapsQuery: "Balai Sudirman Jakarta",
    },
  ],
  loveStory: [
    {
      year: "2019",
      title: "Pertemuan Pertama",
      text: "Dipertemukan dalam sebuah kegiatan kampus, kami hanya berbagi obrolan singkat — namun percakapan itu tidak pernah benar-benar berhenti sejak hari itu.",
    },
    {
      year: "2022",
      title: "Langkah Kecil",
      text: "Setelah menyelesaikan studi dan mulai bekerja di kota yang sama, kami memutuskan untuk berjalan beriringan dengan lebih sungguh-sungguh.",
    },
    {
      year: "2027",
      title: "Menuju Hari Bahagia",
      text: "Dengan restu keluarga, kami memilih untuk melanjutkan kisah ini dalam sebuah janji yang sesungguhnya. Kami mengundang Anda untuk menjadi saksi.",
    },
  ],
  gallery: [
    { gradient: "linear-gradient(150deg,#f6d5e0,#e890a8)", caption: "Senja di taman" },
    { gradient: "linear-gradient(150deg,#cfe7d8,#7fb49c)", caption: "Pagi yang tenang" },
    { gradient: "linear-gradient(150deg,#f3e7cf,#d9b27c)", caption: "Hari yang hangat" },
    { gradient: "linear-gradient(150deg,#d7dff5,#93a5dd)", caption: "Perjalanan pertama" },
    { gradient: "linear-gradient(150deg,#fbe3cf,#e8a06a)", caption: "Tawa sore hari" },
    { gradient: "linear-gradient(150deg,#e3d8f5,#a88fd6)", caption: "Di bawah langit ungu" },
  ],
  quote: {
    text: "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
    source: "QS. Ar-Rum: 21",
  },
  whatsapp: {
    number: "6281234567890",
    message: "Halo, saya ingin bertanya tentang acara pernikahan Aisyah dan Ahmad.",
  },
  closing: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.",
};
