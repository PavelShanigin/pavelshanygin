package com.pavelshanygin.dota2mmr;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {

    private static final String PREFS_NAME = "dota2_mmr_prefs";
    private static final String KEY_NICKNAME = "nickname";
    private static final String KEY_MMR = "mmr";
    private static final String KEY_WINS = "wins";
    private static final String KEY_LOSSES = "losses";

    private TextView tvPlayerName;
    private TextView tvMmr;
    private TextView tvRank;
    private TextView tvStats;
    private EditText etNickname;
    private EditText etMmr;

    private SharedPreferences prefs;

    private String nickname;
    private int mmr;
    private int wins;
    private int losses;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);

        tvPlayerName = findViewById(R.id.tvPlayerName);
        tvMmr = findViewById(R.id.tvMmr);
        tvRank = findViewById(R.id.tvRank);
        tvStats = findViewById(R.id.tvStats);
        etNickname = findViewById(R.id.etNickname);
        etMmr = findViewById(R.id.etMmr);

        Button btnWin = findViewById(R.id.btnWin);
        Button btnLoss = findViewById(R.id.btnLoss);
        Button btnApply = findViewById(R.id.btnApply);
        Button btnReset = findViewById(R.id.btnReset);

        loadData();
        updateUi();

        btnWin.setOnClickListener(v -> {
            mmr += 25;
            wins++;
            saveData();
            updateUi();
        });

        btnLoss.setOnClickListener(v -> {
            mmr = Math.max(0, mmr - 25);
            losses++;
            saveData();
            updateUi();
        });

        btnApply.setOnClickListener(v -> {
            String inputNick = etNickname.getText().toString().trim();
            String inputMmr = etMmr.getText().toString().trim();

            if (!inputNick.isEmpty()) {
                nickname = inputNick;
            }

            if (!inputMmr.isEmpty()) {
                try {
                    int parsedMmr = Integer.parseInt(inputMmr);
                    mmr = Math.max(0, parsedMmr);
                } catch (NumberFormatException e) {
                    Toast.makeText(this, "Введи корректное число MMR", Toast.LENGTH_SHORT).show();
                    return;
                }
            }

            saveData();
            updateUi();
            Toast.makeText(this, "Профиль сохранён", Toast.LENGTH_SHORT).show();
        });

        btnReset.setOnClickListener(v -> {
            wins = 0;
            losses = 0;
            saveData();
            updateUi();
            Toast.makeText(this, "Статистика матчей сброшена", Toast.LENGTH_SHORT).show();
        });
    }

    private void loadData() {
        nickname = prefs.getString(KEY_NICKNAME, "Pavel");
        mmr = prefs.getInt(KEY_MMR, 2500);
        wins = prefs.getInt(KEY_WINS, 0);
        losses = prefs.getInt(KEY_LOSSES, 0);

        etNickname.setText(nickname);
        etMmr.setText(String.valueOf(mmr));
    }

    private void saveData() {
        prefs.edit()
                .putString(KEY_NICKNAME, nickname)
                .putInt(KEY_MMR, mmr)
                .putInt(KEY_WINS, wins)
                .putInt(KEY_LOSSES, losses)
                .apply();
    }

    private void updateUi() {
        tvPlayerName.setText("Игрок: " + nickname);
        tvMmr.setText(mmr + " MMR");
        tvRank.setText("Ранг: " + getRankByMmr(mmr));
        etMmr.setText(String.valueOf(mmr));

        int totalGames = wins + losses;
        int winrate = totalGames > 0 ? Math.round((wins * 100f) / totalGames) : 0;
        tvStats.setText("Побед: " + wins + " · Поражений: " + losses + " · Винрейт: " + winrate + "%");
    }

    private String getRankByMmr(int currentMmr) {
        if (currentMmr < 0) {
            return "Рекрут 1";
        }
        if (currentMmr >= 5620) {
            return "Титан";
        }
        if (currentMmr >= 4620) {
            int star = Math.min(((currentMmr - 4620) / 200) + 1, 5);
            return "Божество " + star;
        }
        String[] medals = {
                "Рекрут",
                "Страж",
                "Рыцарь",
                "Герой",
                "Легенда",
                "Властелин"
        };
        int medalIndex = currentMmr / 770;
        int star = ((currentMmr % 770) / 154) + 1;
        return medals[medalIndex] + " " + star;
    }
}