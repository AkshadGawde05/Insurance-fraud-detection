<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Check if foreign key exists and drop it using raw SQL
        $foreignKeys = DB::select("
            SELECT CONSTRAINT_NAME 
            FROM information_schema.TABLE_CONSTRAINTS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'users' 
            AND CONSTRAINT_TYPE = 'FOREIGN KEY'
            AND CONSTRAINT_NAME LIKE '%company_id%'
        ");
        
        foreach ($foreignKeys as $key) {
            DB::statement("ALTER TABLE users DROP FOREIGN KEY `{$key->CONSTRAINT_NAME}`");
        }
        
        // Drop any indexes on company_id
        $indexes = DB::select("SHOW INDEX FROM users WHERE Column_name = 'company_id'");
        foreach ($indexes as $index) {
            try {
                DB::statement("ALTER TABLE users DROP INDEX `{$index->Key_name}`");
            } catch (\Exception $e) {
                // Index might already be dropped
            }
        }
        
        // Change column type using VARCHAR (TEXT cannot have index)
        DB::statement("ALTER TABLE users MODIFY company_id VARCHAR(255) NULL");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement("ALTER TABLE users MODIFY company_id BIGINT UNSIGNED NULL");
        
        Schema::table('users', function (Blueprint $table) {
            $table->foreign('company_id')->references('id')->on('insurance_companies')->onDelete('set null');
        });
    }
};
