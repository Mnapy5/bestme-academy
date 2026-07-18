<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (Schema::hasTable('modules')) {
            Schema::table('modules', function (Blueprint $table) {
                if (!Schema::hasColumn('modules', 'file_path')) {
                    $table->string('file_path')->nullable()->after('content');
                }
                if (!Schema::hasColumn('modules', 'file_name')) {
                    $table->string('file_name')->nullable()->after('file_path');
                }
                if (!Schema::hasColumn('modules', 'file_size')) {
                    $table->string('file_size')->nullable()->after('file_name');
                }
                if (!Schema::hasColumn('modules', 'file_type')) {
                    $table->string('file_type')->nullable()->after('file_size');
                }
            });
        }
    }

    public function down()
    {
        if (Schema::hasTable('modules')) {
            Schema::table('modules', function (Blueprint $table) {
                if (Schema::hasColumn('modules', 'file_type')) $table->dropColumn('file_type');
                if (Schema::hasColumn('modules', 'file_size')) $table->dropColumn('file_size');
                if (Schema::hasColumn('modules', 'file_name')) $table->dropColumn('file_name');
                if (Schema::hasColumn('modules', 'file_path')) $table->dropColumn('file_path');
            });
        }
    }
};
